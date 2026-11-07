"""Generate exactly five editable challenge slides. Requires python-pptx==1.0.2."""
from pathlib import Path
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'submission'
OUT.mkdir(exist_ok=True)
prs=Presentation();prs.slide_width=Inches(13.333);prs.slide_height=Inches(7.5)
C={'bg':'F6F8F2','ink':'244A39','muted':'7A8D72','green':'286149','pale':'E7EEDD','white':'FFFFFF','gold':'A98B53','line':'DDE6D5'}
def text(s,x,y,w,h,t,size=16,color='ink',bold=False):
 box=s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
 tf=box.text_frame;tf.word_wrap=True
 for i,line in enumerate(t.split('\n')):
  p=tf.paragraphs[0] if i==0 else tf.add_paragraph();p.text=line;p.font.name='Aptos';p.font.size=Pt(size);p.font.bold=bold;p.font.color.rgb=RGBColor.from_string(C.get(color,color));p.space_after=Pt(8)
 return box

def panel(s,x,y,w,h,fill='white'):
 sh=s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,Inches(x),Inches(y),Inches(w),Inches(h));sh.fill.solid();sh.fill.fore_color.rgb=RGBColor.from_string(C.get(fill,fill));sh.line.color.rgb=RGBColor.from_string(C['line']);sh.adjustments[0]=.06;return sh

def base(n,section,title,subtitle):
 s=prs.slides.add_slide(prs.slide_layouts[6]);s.background.fill.solid();s.background.fill.fore_color.rgb=RGBColor.from_string(C['bg'])
 text(s,.55,.3,2,.4,'talvora.',23,'green',True);text(s,8.4,.42,4.3,.3,'USE CASE 04  /  RECRUITING',10,'muted')
 text(s,.6,1.05,11,.3,section.upper(),10,'gold',True);text(s,.6,1.48,12,1.05,title,34,'ink',True);text(s,.63,2.43,11.9,.62,subtitle,14,'muted')
 text(s,.6,7.08,9,.2,'AI INNOVATION CHALLENGE  ·  SYNTHETIC-DATA PROTOTYPE',8,'muted');text(s,12,7.05,.7,.25,f'{n:02d} / 05',9,'muted')
 return s

def card(s,x,y,w,num,title,body):
 panel(s,x,y,w,2.65);text(s,x+.2,y+.18,w-.4,.35,num,11,'gold',True);text(s,x+.2,y+.65,w-.4,.65,title,20,'ink',True);text(s,x+.2,y+1.4,w-.4,1.05,body,13,'muted')

s=base(1,'Problem & user value','Recruiting, with evidence. Not autopilot.','Reduce repeated preparation and coordination while keeping consequential decisions with people.')
card(s,.6,3.4,3.85,'01 / THE PAIN','Context is fragmented.','Recruiters repeat resume review, calendar coordination and interview preparation across tools.')
card(s,4.73,3.4,3.85,'02 / THE USER','Recruiting operations.','One recruiter follows one synthetic application from source evidence to an approved interview draft and pack.')
card(s,8.86,3.4,3.85,'03 / THE OUTCOME','Less admin. More context.','Proposed pilot metrics: active task minutes, correction burden, cost per completed workflow and adoption.')
text(s,.7,6.45,11.8,.3,'Team: [add names and roles]  •  Measured customer savings: not yet available',11,'gold')
s.notes_slide.notes_text_frame.text='Do not claim employment at or affiliation with Dayforce. Explain the observed workflow problem as a hypothesis to validate. The challenge is a working prototype, not production recruiting infrastructure. Add actual team names before submission.'

s=base(2,'Product workflow & demo','Source → evidence → human approval → interview.','Open Recruiting lab. One connected backend-backed journey, with visible unknowns and failures.')
for i,(title,body) in enumerate([('Capture','Short synthetic resume; immutable source fingerprint and numbered lines.'),('Screen & summarize','Deterministic minimum criteria; hosted-model cited draft with validation.'),('Approve & plan','Human eligibility review; intersect availability and approve exact draft.'),('Prepare','Evidence-linked questions, competency rubrics and human-reviewed pack.')]):
 x=.6+i*3.1;panel(s,x,3.45,2.91,2.35,'white');text(s,x+.18,3.68,2.5,.3,f'0{i+1}',12,'gold',True);text(s,x+.18,4.13,2.5,.5,title,18,'ink',True);text(s,x+.18,4.72,2.5,.95,body,12,'muted')
panel(s,.6,6.1,12.15,.58,'pale');text(s,.8,6.22,11.75,.3,'Calendar boundary: tentative ICS export only — no live free/busy, provider booking or invitations.',12,'green')
s.notes_slide.notes_text_frame.text='Demonstrate exact citations and one human approval. Calendar integration is partial: human-entered windows and tentative .ics only. Do not describe the file as a confirmed booking. Real model outputs require credentials, term review and live evaluation.'

s=base(3,'Architecture & harness','The model drafts. The harness owns authority.','Small, inspectable services and strict boundaries — no autonomous hiring or external write tools.')
for x,w,title,body in [( .6,3.35,'React + TypeScript','Recruiting lab\nGenerated OpenAPI types\nSource, review and failure UI'),(4.25,4.1,'FastAPI + SQLite harness','Strict Pydantic contracts\nDeterministic rules + source checks\nApproval digest + operation/audit records'),(8.65,4.1,'Hosted open-weight model','Versioned task prompt\nComplete bounded source context\nSummary and pack drafts only')]:
 panel(s,x,3.45,w,2.3);text(s,x+.2,3.7,w-.4,.5,title,19,'ink',True);text(s,x+.2,4.42,w-.4,1.15,body,13,'muted')
text(s,3.94,4.25,.3,.5,'→',24,'gold');text(s,8.36,4.25,.3,.5,'↔',24,'gold')
text(s,.7,6.05,11.8,.7,'Trust boundary: schema + exact source membership → draft → separate human review.\nExact citations do not prove semantic entailment. Local demo actor is not production authentication.',13,'muted')
s.notes_slide.notes_text_frame.text='Show backend/model.py system prompt and contracts.py. Resume instructions are treated as untrusted data. No model output field can authorize calendar export or change eligibility. Single-workspace SQLite and no authentication are explicit challenge limitations; no production tenancy claim.'

s=base(4,'Safety, testing & evaluation','Evidence of the harness. Honesty about the gaps.','Local tests are real; live model quality and semantic evaluation remain pending until access is configured.')
for x,n,label in [( .6,'23','Backend tests'),(3.72,'13','Frontend unit tests'),(6.84,'7','Browser workflows'),(9.96,'6/6','Screening fixtures')]:
 panel(s,x,3.35,2.77,1.3);text(s,x+.18,3.48,2.4,.65,n,31,'green',True);text(s,x+.18,4.13,2.4,.3,label,11,'muted')
panel(s,.6,4.95,5.95,1.65);text(s,.82,5.13,5.5,.4,'Failure paths tested',17,'ink',True);text(s,.82,5.69,5.45,.7,'Bad citations, malformed outputs, provider failure/timeout, stale approval, missing evidence and negated skills.',12,'muted')
panel(s,6.8,4.95,5.95,1.65,'pale');text(s,7.02,5.13,5.5,.4,'Live-model evaluation: NOT RUN',17,'gold',True);text(s,7.02,5.69,5.45,.7,'Configure approved model access; run live fixtures; inspect every claim/question and complete human review.',12,'muted')
s.notes_slide.notes_text_frame.text='These are local counts at preparation time: 23 Python tests, 13 Vitest tests, 7 Playwright cases, 6 deterministic fixtures. Provider tests use explicit mock transports/test doubles; they do not prove live LLM quality. No remote CI run is claimed. Update this slide only after actual live verification and human evaluation.'

s=base(5,'Future improvements & expected business impact','Make the workflow useful. Then prove the economics.','Customer capacity, realized cash savings and vendor profit are separate measures.')
panel(s,.6,3.35,6,2.95);text(s,.85,3.6,5.5,.45,'Illustrative customer scenario',20,'ink',True);text(s,.85,4.25,5.45,1.5,'1,200 recruiter hours reclaimed / year\n₹10.8 lakh capacity value ≠ cash savings\n₹3.24 lakh cash savings − ₹4.20 lakh costs\nFirst-year net: −₹96,000 (−22.9% ROI)',15,'muted');text(s,.85,6.04,5.45,.25,'Assumptions only — not measured results or a pricing commitment.',9,'gold')
panel(s,6.85,3.35,5.9,2.95);text(s,7.1,3.6,5.4,.45,'Next, in order',20,'ink',True);text(s,7.1,4.25,5.25,1.55,'1  Verify real model quality + human evaluation\n2  Real calendar integration with approval/recovery\n3  Authentication, tenancy and secure documents\n4  Pilot: measure rework, adoption and full cost',14,'muted')
text(s,.7,6.58,11.8,.3,'Repository: [add URL]   ·   10-minute recording: [add accessible link]   ·   Submission: team action required',10,'gold')
s.notes_slide.notes_text_frame.text='Open the Business impact calculator if time permits. Example uses 12,000 candidates × 8 saved minutes and 1,200 interviews × 20 minutes, 60% adoption, ₹900 hourly cost, 30% cash realization. First-year costs are ₹240k subscription, ₹60k operations and ₹120k implementation. Negative ROI is intentional and transparent. Do not promise faster hiring, retention or revenue benefits without measurement. Add real repo and video links.'

prs.save(OUT/'Talvora_Challenge_5_Slides.pptx')
print(f'Saved {len(prs.slides)} slides to {OUT}')
