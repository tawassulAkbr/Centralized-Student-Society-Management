"""End-to-end test. Run from the project root with Python Playwright and Chromium installed."""
import os, subprocess, shutil, secrets, time, socket, json, urllib.request, http.cookiejar
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

class Client:
    def __init__(self,base):
        self.base=base
        self.http=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    def api(self,op,**body):
        req=urllib.request.Request(self.base+'/api/'+op,data=json.dumps(body).encode() if body else None,headers={'Content-Type':'application/json'})
        return json.load(self.http.open(req))

def start():
    with socket.socket() as s:
        s.bind(('127.0.0.1',0))
        port=s.getsockname()[1]
    base=f'http://127.0.0.1:{port}'
    pw=secrets.token_hex(15)
    proc=subprocess.Popen(['node','server/start.js'],env={**os.environ,'DATABASE_FILE':':memory:','HOST':'127.0.0.1','PUBLIC_URL':base,
        'PORT':str(port),'ADMIN_EMAIL':'admin@example.test','ADMIN_PASSWORD':pw,'RESEND_API_KEY':'','GOOGLE_CLIENT_ID':''})
    for _ in range(100):
        try: Client(base).api('session');break
        except OSError: time.sleep(.05)
    return proc,base,pw

def seed(base,pw):
    admin=Client(base);admin.api('login',email='admin@example.test',password=pw)
    heads=[]
    for i,(person,club,category,about) in enumerate([
        ('Ayesha','Creative Computing','Technology','Build playful apps and explore the intersection of art and code.'),
        ('Hassan','Frame Society','Photography','Meet other photographers for campus photo walks and exhibitions.'),
        ('Sara','Debating Union','Speaking','Practice public speaking and prepare for inter-university debates.'),
        ('Ahmed','Green Campus','Environment','Organize campus cleanups and tree planting days with local volunteers.')]):
        h=Client(base)
        h.api('signup',name=person,email=f'head{i}@example.test',role='head',password=pw,societyName=club,category=category,description=about)
        sid=h.api('state')['societies'][0]['id']
        admin.api('society-decision',id=sid,status='approved')
        heads.append(h)
    st=Client(base)
    st.api('signup',name='Tawassul',email='student@example.test',password=pw)
    for i,(title,venue,about) in enumerate([('Golden Hour Walk','Library courtyard','Bring a camera or a phone. We will explore portraits in natural light.'),('Open Mic Night','Main auditorium','Try a three-minute speech and get feedback from the debating team.')]):
        heads[i+1].api('propose',title=title,location=venue,description=about,date=f'2099-02-{16+i}')
        eid=next(x['id'] for x in admin.api('state')['events'] if x['status']=='pending')
        admin.api('event-decision',id=eid,status='approved')
    admin.api('announce',title='Spring societies fair',body='Visit the main lawn on Friday to meet club organizers.',audience='all')
    return admin,heads,st

def browser(p):
    exe=os.getenv('CHROMIUM_PATH') or shutil.which('chromium')
    return p.chromium.launch(executable_path=exe,headless=True,args=['--no-sandbox'])

def run():
    proc,base,pw=start()
    try:
        a,heads,st=seed(base,pw)
        with sync_playwright() as p:
            b=browser(p)
            page=b.new_page(viewport={'width':1280,'height':720})
            page.set_default_timeout(6000)
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            def goto(path):
                page.goto(base+path)
                page.locator('main' if path!='/' else '#root > *').first.wait_for()
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),path
            def login(user):
                if page.locator(".signout").count():
                    page.locator(".signout").click()
                    page.wait_for_url(base+"/login")
                    page.locator("[name=email]").wait_for()
                goto('/login')
                page.locator('[name=email]').fill(user+'@example.test')
                page.locator('[name=password]').fill(pw)
                page.locator('form button').click()
                page.locator('.banner').wait_for()
            def shot(name):
                if os.getenv('SNAP_DIR'):page.screenshot(path=os.path.join(os.environ['SNAP_DIR'],name+'.png'))
            goto('/');shot('home')
            login('head0');shot('head')
            goto('/event-proposal')
            for k,v in {'title':'Build Night','date':'2099-01-23','location':'Innovation Lab','description':'Form a team and build a prototype.'}.items():page.locator('[name='+k+']').fill(v)
            page.locator('form button').click()
            page.wait_for_url(base+'/events')
            expect(page.get_by_text('pending',exact=True)).to_be_visible()
            login('admin');shot('admin')
            page.get_by_role('button',name='Approve',exact=True).click()
            page.get_by_text('All reviews are complete.').wait_for()
            login('student')
            goto('/communities');shot('clubs')
            page.locator('article').filter(has_text='Creative Computing').get_by_text('Join society').click()
            page.get_by_text('Leave',exact=True).wait_for()
            goto('/my-societies');expect(page.get_by_text('Creative Computing')).to_be_visible()
            goto('/events');shot('events')
            event=page.locator('article').filter(has_text='Build Night')
            event.locator('summary').click()
            event.locator('input').fill('Pixel Crew')
            event.locator('button').click()
            event.locator('.registered').wait_for()
            page.reload();event.locator('.registered').wait_for()
            goto('/team-chat')
            page.locator('[name=body]').fill('See you in the lab!')
            page.get_by_text('Send',exact=True).click()
            page.locator('blockquote').wait_for()
            assert len(heads[0].api('state')['attendees'])==1
            page.set_viewport_size({'width':390,'height':844})
            for path in ['/dashboard','/communities','/my-societies','/events','/team-details','/team-chat','/settings','/announcements']:
                goto(path)
                if path=='/dashboard':shot('mobile')
            page.get_by_text('Sign out ↗').click()
            page.wait_for_url(base+'/login')
            goto('/signup')
            page.locator('[name=role]').select_option('head')
            page.locator('[name=societyName]').wait_for()
            assert not errors,errors
            b.close()
            print('PASS browser workflows and mobile layout')
    finally:
        proc.terminate();proc.wait()
if __name__=='__main__':run()
