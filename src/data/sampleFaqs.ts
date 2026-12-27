import type { FaqItem, LibraryDocument, QueryLogEntry } from '@/src/types';

export const SAMPLE_FAQS: FaqItem[] = [
  // 1. Admissions (5)
  {
    id: 'ADM-001',
    category: 'Admissions',
    question: 'What is the admission eligibility criteria for undergraduate B.Tech programs?',
    answer:
      'Demonstration data: Applicants must have completed 10+2 (Intermediate) or equivalent with Mathematics, Physics, and Chemistry, securing a minimum aggregate of 60% marks (55% for reserved categories). Final admission is determined by valid state or national entrance exam rank and counseling allotment.',
    keywords: ['admission', 'eligibility', 'btech', 'undergraduate', 'marks', 'entrance', 'criteria', 'intermediate', 'counseling'],
    isDemo: true,
  },
  {
    id: 'ADM-002',
    category: 'Admissions',
    question: 'Which documents are required during physical admission verification?',
    answer:
      'Demonstration data: Please bring original and two photocopies of your 10th and 12th mark sheets, Transfer Certificate (TC), Study/Conduct Certificate, Entrance Rank Card, Allotment Letter, Aadhaar/ID proof, passport-size photographs (6 copies), and applicable caste or income certificates.',
    keywords: ['documents', 'verification', 'certificates', 'transfer', 'rank card', 'allotment', 'photographs', 'aadhaar', 'originals'],
    isDemo: true,
  },
  {
    id: 'ADM-003',
    category: 'Admissions',
    question: 'How do I apply under the management or NRI quota?',
    answer:
      'Demonstration data: Management and NRI quota applications are submitted through the Admissions Portal during the notified window. Candidates must submit academic transcripts, passport/sponsorship documents (for NRI applicants), and pay the non-refundable application processing fee before the counseling interview.',
    keywords: ['management', 'nri', 'quota', 'apply', 'portal', 'sponsorship', 'application', 'seat'],
    isDemo: true,
  },
  {
    id: 'ADM-004',
    category: 'Admissions',
    question: 'Can I request a branch change after the first year of engineering?',
    answer:
      'Demonstration data: Branch change requests are considered once at the start of the third semester for students who pass all first-year subjects on the first attempt with a CGPA of 8.5 or above. Approvals depend strictly on seat vacancies in the target department and merit ranking.',
    keywords: ['branch change', 'department', 'transfer', 'second year', 'cgpa', 'first year', 'vacancy', 'merit'],
    isDemo: true,
  },
  {
    id: 'ADM-005',
    category: 'Admissions',
    question: 'What is the process for lateral entry admission into second year?',
    answer:
      'Demonstration data: Diploma holders in relevant engineering branches may apply for lateral entry directly into the third semester via the state lateral entry test (ECET/equivalent). Seat confirmation requires submitting the consolidated diploma marks memo and provisional certificate during verification.',
    keywords: ['lateral entry', 'diploma', 'ecet', 'second year', 'third semester', 'direct admission'],
    isDemo: true,
  },

  // 2. Academics (5)
  {
    id: 'ACA-001',
    category: 'Academics',
    question: 'What is the minimum attendance requirement to appear for semester exams?',
    answer:
      'Demonstration data: Students must maintain a minimum of 75% aggregate attendance across all subjects and labs in a semester. Condonation between 65% and 74% may be considered on documented medical grounds by the Academic Committee upon submitting supporting hospital certificates within 5 working days.',
    keywords: ['attendance', 'minimum', 'percentage', '75', 'condonation', 'medical', 'shortage', 'detention'],
    isDemo: true,
  },
  {
    id: 'ACA-002',
    category: 'Academics',
    question: 'How is the credit system and CGPA calculation structured?',
    answer:
      'Demonstration data: Each theory course, laboratory, and project carries designated credits based on weekly instructional hours. SGPA is computed as the credit-weighted average of grade points in a semester, and CGPA reflects the cumulative credit-weighted average across all completed semesters on a 10-point scale.',
    keywords: ['credits', 'cgpa', 'sgpa', 'calculation', 'grade points', '10-point', 'gpa', 'grading'],
    isDemo: true,
  },
  {
    id: 'ACA-003',
    category: 'Academics',
    question: 'How do students register for open electives and minor degree tracks?',
    answer:
      'Demonstration data: Open elective and minor track registration opens two weeks before the start of each semester through the Student Academic Portal. Seats are allocated on a CGPA and preference basis, and students may add or drop an elective within the first 7 instructional days.',
    keywords: ['open elective', 'minor degree', 'registration', 'add drop', 'course', 'portal', 'specialization'],
    isDemo: true,
  },
  {
    id: 'ACA-004',
    category: 'Academics',
    question: 'Who should I contact to access the academic calendar and syllabus PDFs?',
    answer:
      'Demonstration data: Official semester academic calendars, course structures, and syllabus PDFs are published in the Downloads section of the Student Portal. For regulation-specific clarifications, contact your department academic coordinator or Faculty Advisor.',
    keywords: ['academic calendar', 'syllabus', 'pdf', 'schedule', 'curriculum', 'regulation', 'coordinator'],
    isDemo: true,
  },
  {
    id: 'ACA-005',
    category: 'Academics',
    question: 'What is the maximum permissible duration to complete a 4-year degree?',
    answer:
      'Demonstration data: Under standard university regulations, a 4-year undergraduate program must be completed within a maximum of 8 academic years from the date of initial admission, including any approved academic breaks or backlog clearance attempts.',
    keywords: ['maximum duration', 'degree completion', 'years', 'academic break', 'backlog', 'regulation'],
    isDemo: true,
  },

  // 3. Examination Rules (5)
  {
    id: 'EXM-001',
    category: 'Examination Rules',
    question: 'How do I download my hall ticket and what if there is a name mismatch?',
    answer:
      'Demonstration data: Hall tickets are released on the Examination Portal 5 days before theory exams, subject to fee clearance and attendance eligibility. If you spot a spelling or photo mismatch, report it to the Controller of Examinations (CoE) office at least 48 hours before your first exam with your ID card.',
    keywords: ['hall ticket', 'admit card', 'download', 'exam', 'mismatch', 'spelling', 'coe', 'controller'],
    isDemo: true,
  },
  {
    id: 'EXM-002',
    category: 'Examination Rules',
    question: 'What is the procedure for revaluation or recounting of answer scripts?',
    answer:
      'Demonstration data: Students may apply for recounting or revaluation within 7 calendar days of result publication via the Exam Portal by paying the prescribed per-subject fee. Updated marks, if changed beyond the regulation threshold, are reflected on the portal within 3–4 weeks.',
    keywords: ['revaluation', 'recounting', 'answer script', 'results', 'marks', 'apply', 'deadline', 'recheck'],
    isDemo: true,
  },
  {
    id: 'EXM-003',
    category: 'Examination Rules',
    question: 'What are the passing criteria for internal and external semester exams?',
    answer:
      'Demonstration data: Students typically need a minimum of 35% in the end-semester external examination and 40% combined aggregate (internal continuous assessment plus external exam) to pass a theory course. Laboratory courses require 50% combined marks and successful completion of scheduled practical records.',
    keywords: ['passing criteria', 'pass marks', 'internal', 'external', 'minimum', 'lab', 'aggregate', 'theory'],
    isDemo: true,
  },
  {
    id: 'EXM-004',
    category: 'Examination Rules',
    question: 'What items are prohibited inside the examination hall?',
    answer:
      'Demonstration data: Mobile phones, smartwatches, Bluetooth earphones, programmable calculators, written chits, and unauthorized reference notes are strictly prohibited inside the exam hall. Possession of prohibited materials or malpractice is referred to the Disciplinary Committee and may lead to exam cancellation.',
    keywords: ['prohibited', 'items', 'exam hall', 'mobile phone', 'smartwatch', 'calculator', 'malpractice', 'rules'],
    isDemo: true,
  },
  {
    id: 'EXM-005',
    category: 'Examination Rules',
    question: 'How do supplementary exams work if I have a backlog in a subject?',
    answer:
      'Demonstration data: Supplementary examinations are conducted at the end of each semester cycle for students with pending backlogs. Register before the notified last date on the Examination Portal, select the backlog subject codes, and pay the supplementary exam fee to generate your revised hall ticket.',
    keywords: ['supplementary', 'backlog', 'arrear', 'failed', 'reappear', 'register', 'subject code', 'exam fee'],
    isDemo: true,
  },

  // 4. Scholarships (5)
  {
    id: 'SCH-001',
    category: 'Scholarships',
    question: 'What merit scholarships are offered to high-performing students?',
    answer:
      'Demonstration data: Top-ranking entrants based on entrance exam rank and current students maintaining a semester SGPA above 9.2 with no backlogs are eligible for institutional merit tuition waivers ranging from 15% to 50% depending on the notified slab and available annual budget.',
    keywords: ['merit', 'scholarship', 'tuition waiver', 'sgpa', 'rank', 'topper', 'discount', 'high performing'],
    isDemo: true,
  },
  {
    id: 'SCH-002',
    category: 'Scholarships',
    question: 'How can eligible students apply for government fee reimbursement scholarships?',
    answer:
      'Demonstration data: Submit your application on the official state scholarship portal using your allotment order, bonafide certificate, income certificate, caste certificate (if applicable), and Aadhaar-linked bank passbook. After online submission, deposit the printed acknowledgment copy at the Scholarship Cell for institutional verification.',
    keywords: ['government', 'reimbursement', 'state scholarship', 'income certificate', 'bonafide', 'apply', 'bank'],
    isDemo: true,
  },
  {
    id: 'SCH-003',
    category: 'Scholarships',
    question: 'Do scholarships require renewal every academic year?',
    answer:
      'Demonstration data: Yes, both government and institutional scholarships require annual renewal before the announced deadline. Renewal generally requires minimum 75% attendance, promotion to the next academic year without disciplinary holds, and meeting the academic performance threshold of the respective scheme.',
    keywords: ['renewal', 'every year', 'annual', 'continue', 'scholarship deadline', 'attendance', 'requirement'],
    isDemo: true,
  },
  {
    id: 'SCH-004',
    category: 'Scholarships',
    question: 'Are there financial aid options for economically weaker students?',
    answer:
      'Demonstration data: The Student Welfare Office administers need-based hardship grants, alumni-funded book stipends, and installment fee deferrals for students facing sudden financial difficulty. Applications require family income documentation and a brief statement reviewed confidentially by the Welfare Committee.',
    keywords: ['financial aid', 'need based', 'ews', 'economically weaker', 'hardship', 'grant', 'stipend', 'welfare'],
    isDemo: true,
  },
  {
    id: 'SCH-005',
    category: 'Scholarships',
    question: 'Are scholarships available for sports achievers and cultural winners?',
    answer:
      'Demonstration data: Students representing the university at national, state, or inter-university sports tournaments and accredited cultural championships may qualify for partial tuition waivers, free kit allowances, and special attendance consideration through the Sports & Cultural Council.',
    keywords: ['sports', 'cultural', 'scholarship', 'athletics', 'tournament', 'national', 'waiver', 'talent'],
    isDemo: true,
  },

  // 5. Placements (5)
  {
    id: 'PLC-001',
    category: 'Placements',
    question: 'When do campus placement drives start for final-year students?',
    answer:
      'Demonstration data: Pre-placement training and mock assessments typically begin in the sixth semester, while formal campus recruitment drives open at the start of the seventh semester (July–August) and continue through April across core, IT, analytics, and consulting recruiters.',
    keywords: ['placements', 'drive', 'campus recruitment', 'final year', 'start', 'seventh semester', 'companies', 'jobs'],
    isDemo: true,
  },
  {
    id: 'PLC-002',
    category: 'Placements',
    question: 'What is the eligibility policy to sit for campus placement drives?',
    answer:
      'Demonstration data: Eligibility varies by visiting recruiter, though most drives require a minimum CGPA of 6.5–7.0, no active backlogs at the time of registration, and completed pre-placement orientation modules. Students who opt out of placements must submit a signed undertaking to the T&P Cell.',
    keywords: ['placement eligibility', 'cgpa', 'backlogs', 'sit for drive', 't&p', 'training', 'recruiter'],
    isDemo: true,
  },
  {
    id: 'PLC-003',
    category: 'Placements',
    question: 'What does the One Student One Offer / Dream Offer policy mean?',
    answer:
      'Demonstration data: Under the demo placement policy, once a student accepts a full-time job offer in a standard tier, they remain ineligible for equal-tier drives so peers have fair opportunities. However, placed students may still appear for designated "Dream" or "Super Dream" tier companies offering significantly higher compensation packages.',
    keywords: ['one student one offer', 'dream offer', 'super dream', 'multiple offers', 'policy', 'package', 'ctc'],
    isDemo: true,
  },
  {
    id: 'PLC-004',
    category: 'Placements',
    question: 'What resume format and interview preparation support does the T&P Cell provide?',
    answer:
      'Demonstration data: The Training & Placement Cell provides an approved one-page resume template, weekly aptitude workshops, coding contest clubs, technical mock interviews with alumni mentors, and HR communication clinics accessible via the Placement Portal.',
    keywords: ['resume', 'format', 'template', 'mock interview', 'preparation', 'aptitude', 'coding', 'workshop'],
    isDemo: true,
  },
  {
    id: 'PLC-005',
    category: 'Placements',
    question: 'What documents are needed on the day of a campus placement drive?',
    answer:
      'Demonstration data: Carry two printed copies of your verified resume, college ID card, passport-size photos, photocopies of 10th/12th/semester mark sheets, internship certificates, and a charged laptop if an online coding assessment is scheduled. Business formal attire is expected.',
    keywords: ['placement day', 'documents', 'dress code', 'formal', 'id card', 'resume copies', 'drive'],
    isDemo: true,
  },

  // 6. Hostel (5)
  {
    id: 'HST-001',
    category: 'Hostel',
    question: 'How do I apply for campus hostel accommodation and room allotment?',
    answer:
      'Demonstration data: New students can apply for hostel accommodation through the Hostel Portal immediately after admission confirmation. Room allotments consider distance from hometown, year of study, and room-type preference (2-sharing, 3-sharing, or AC/non-AC) on a first-come, availability-based basis.',
    keywords: ['hostel', 'accommodation', 'room allotment', 'apply', 'sharing', 'ac', 'boarding', 'dorm'],
    isDemo: true,
  },
  {
    id: 'HST-002',
    category: 'Hostel',
    question: 'What are the hostel gate timings and curfew rules?',
    answer:
      'Demonstration data: Standard demonstration hostel gate timings require residents to return by 9:30 PM on weekdays and 10:00 PM on weekends. Late entry requires prior written permission from the Hostel Warden. Overnight leave requests must be submitted through the digital outpass system at least 24 hours in advance.',
    keywords: ['curfew', 'gate timing', 'late entry', 'outpass', 'warden', 'night', 'leave', 'hostel rules'],
    isDemo: true,
  },
  {
    id: 'HST-003',
    category: 'Hostel',
    question: 'Are mess charges included in the hostel fee and can I change my meal plan?',
    answer:
      'Demonstration data: Standard hostel billing separates room rent from monthly mess charges (or bundles them as an annual package depending on block selection). Vegetarian and special diet adjustments can be submitted to the Mess Committee before the 25th of each month for the following billing cycle.',
    keywords: ['mess', 'food', 'meal plan', 'dining', 'hostel fee', 'vegetarian', 'menu', 'billing'],
    isDemo: true,
  },
  {
    id: 'HST-004',
    category: 'Hostel',
    question: 'Can parents or friends stay inside the hostel rooms?',
    answer:
      'Demonstration data: Outside visitors, including friends and family, are not permitted inside residential rooms to protect student privacy and safety. Visitors may meet residents in the designated ground-floor reception lounge during visiting hours (4:00 PM to 7:30 PM). Guest house bookings for visiting parents are coordinated via the Campus Admin office.',
    keywords: ['visitors', 'parents', 'friends', 'guest', 'stay', 'lounge', 'visiting hours', 'hostel'],
    isDemo: true,
  },
  {
    id: 'HST-005',
    category: 'Hostel',
    question: 'How do I report maintenance issues like Wi-Fi outages or plumbing leaks in the hostel?',
    answer:
      'Demonstration data: Log maintenance tickets (electrical, plumbing, carpentry, or Wi-Fi connectivity) through the Hostel Maintenance Desk on the Student Portal, noting your block and room number. Urgent safety or water-supply issues should be escalated immediately to the Block Caretaker.',
    keywords: ['maintenance', 'complaint', 'plumbing', 'electrical', 'wifi', 'leak', 'repair', 'caretaker', 'room'],
    isDemo: true,
  },

  // 7. Fees (5)
  {
    id: 'FEE-001',
    category: 'Fees',
    question: 'What are the accepted payment modes for tuition and exam fees?',
    answer:
      'Demonstration data: Fees can be paid online through the Student Fee Portal using UPI, debit/credit cards, and net banking. Demand drafts (DD) drawn in favor of the institution are accepted at the Accounts Counter during working hours (9:30 AM – 4:00 PM). Cash payments above minimal counter limits are discouraged.',
    keywords: ['payment', 'fee', 'tuition', 'upi', 'online', 'net banking', 'demand draft', 'card', 'pay'],
    isDemo: true,
  },
  {
    id: 'FEE-002',
    category: 'Fees',
    question: 'Is there a late fee penalty if tuition fees are paid after the due date?',
    answer:
      'Demonstration data: Payments completed after the notified semester due date accrue a graded late fee fine per week of delay, as announced in the semester fee circular. Students facing genuine financial delays may request a written extension from the Finance Officer prior to the deadline.',
    keywords: ['late fee', 'penalty', 'fine', 'due date', 'deadline', 'extension', 'delay', 'overdue'],
    isDemo: true,
  },
  {
    id: 'FEE-003',
    category: 'Fees',
    question: 'How can I download fee receipts and get a bonafide fee structure letter for education loans?',
    answer:
      'Demonstration data: Digital payment receipts are generated instantly under Finance → Payment History on the Student Portal. For bank education loans, submit an online request for an official Fee Structure & Bonafide Certificate, which is typically issued by the Accounts Office within 3 working days.',
    keywords: ['receipt', 'download', 'education loan', 'bank', 'fee structure', 'bonafide', 'invoice', 'accounts'],
    isDemo: true,
  },
  {
    id: 'FEE-004',
    category: 'Fees',
    question: 'What is the fee refund policy if I withdraw my admission?',
    answer:
      'Demonstration data: Admission withdrawal refunds follow statutory higher-education regulatory guidelines based on the exact date of formal withdrawal prior to or after the academic session begins. Processing deducts applicable administrative charges and requires returning the original fee receipt and No-Dues form.',
    keywords: ['refund', 'withdrawal', 'cancel admission', 'policy', 'deduction', 'no dues', 'money back'],
    isDemo: true,
  },
  {
    id: 'FEE-005',
    category: 'Fees',
    question: 'When is the refundable caution deposit returned after graduation?',
    answer:
      'Demonstration data: Caution deposits (library, laboratory, and hostel deposits) are refunded via NEFT bank transfer after graduation once the student completes digital No-Dues clearance across all departments, returns library books/ID items, and submits verified bank account details.',
    keywords: ['caution deposit', 'refund', 'graduation', 'neft', 'no dues', 'library deposit', 'security deposit'],
    isDemo: true,
  },

  // 8. Campus Facilities (5)
  {
    id: 'FAC-001',
    category: 'Campus Facilities',
    question: 'What are the central library working hours and book borrowing limits?',
    answer:
      'Demonstration data: The Central Library operates from 8:00 AM to 9:00 PM on weekdays and 9:00 AM to 5:00 PM on Saturdays, with extended reading-room hours during final examinations. Undergraduate students may borrow up to 4 books for 14 days, renewable once if no reservation hold exists.',
    keywords: ['library', 'timings', 'working hours', 'borrow', 'books', 'renew', 'reading room', 'return'],
    isDemo: true,
  },
  {
    id: 'FAC-002',
    category: 'Campus Facilities',
    question: 'How do students connect to campus Wi-Fi and reset portal credentials?',
    answer:
      'Demonstration data: Connect to the secured campus SSID using your roll number and IT portal password. Each student may register up to two devices simultaneously. If your password expires or locks out, reset it via the IT Helpdesk Portal or visit the Network Support Lab in Block A.',
    keywords: ['wifi', 'internet', 'password', 'login', 'reset', 'it helpdesk', 'ssid', 'network', 'portal'],
    isDemo: true,
  },
  {
    id: 'FAC-003',
    category: 'Campus Facilities',
    question: 'Are campus bus routes and transport passes available for day scholars?',
    answer:
      'Demonstration data: Yes, dedicated campus shuttle buses run along major city routes during morning arrival and evening departure windows. Day scholars can purchase semester or annual transport passes through the Transport Desk after selecting their boarding stop on the portal.',
    keywords: ['bus', 'transport', 'shuttle', 'routes', 'pass', 'day scholar', 'commute', 'boarding stop'],
    isDemo: true,
  },
  {
    id: 'FAC-004',
    category: 'Campus Facilities',
    question: 'What sports, gym, and recreation facilities are accessible on campus?',
    answer:
      'Demonstration data: Campus facilities include indoor badminton and table tennis courts, basketball and cricket grounds, a student fitness center (gym), and yoga studios. Gym memberships require a quick registration with the Physical Education Office and carrying indoor-only athletic shoes.',
    keywords: ['sports', 'gym', 'fitness', 'grounds', 'badminton', 'cricket', 'basketball', 'recreation'],
    isDemo: true,
  },
  {
    id: 'FAC-005',
    category: 'Campus Facilities',
    question: 'Where is the campus health center and is emergency medical support available?',
    answer:
      'Demonstration data: The Campus Health Center is located near the Main Gate / Student Activity Block and offers first-aid, basic consultations, and nurse support during college hours. A 24/7 on-call ambulance service is tied to partner hospitals for medical emergencies involving hostel residents or on-campus students.',
    keywords: ['medical', 'health center', 'doctor', 'clinic', 'ambulance', 'emergency', 'first aid', 'sick'],
    isDemo: true,
  },

  // 9. Internships (5)
  {
    id: 'INT-001',
    category: 'Internships',
    question: 'Is a summer internship mandatory for completing the undergraduate degree?',
    answer:
      'Demonstration data: Yes, undergraduate programs typically require at least one approved industry or research internship (4–8 weeks) completed between the fourth and seventh semesters. Students must submit a completion certificate, supervisor evaluation, and short technical report to earn designated internship credits.',
    keywords: ['internship', 'mandatory', 'summer', 'credits', 'duration', 'report', 'certificate', 'requirement'],
    isDemo: true,
  },
  {
    id: 'INT-002',
    category: 'Internships',
    question: 'How do I get a No Objection Certificate (NOC) for an off-campus internship?',
    answer:
      'Demonstration data: Upload your official internship offer letter (stating company name, role, start/end dates, and mentor details) to the Internship Portal. Once endorsed by your Faculty Advisor and Head of Department (HoD), the NOC is issued electronically within 2–4 working days.',
    keywords: ['noc', 'no objection certificate', 'off campus', 'offer letter', 'hod', 'internship letter', 'approval'],
    isDemo: true,
  },
  {
    id: 'INT-003',
    category: 'Internships',
    question: 'Can a final-semester internship convert into full-time credit exemption?',
    answer:
      'Demonstration data: Eligible final-semester students holding verified full-time internship offers may apply for academic credit conversion or project-in-industry status. Approval requires HoD sign-off, a designated faculty co-guide, bi-weekly progress logs, and an end-semester viva defense.',
    keywords: ['final semester', 'conversion', 'ppo', 'exemption', 'credit', 'project', 'viva', 'industry'],
    isDemo: true,
  },
  {
    id: 'INT-004',
    category: 'Internships',
    question: 'Where can students find verified research internships with campus faculty?',
    answer:
      'Demonstration data: Departmental research laboratories announce semester and summer undergraduate research assistantships on the Innovation & Research Portal each March and October. Students can also directly email faculty leads with a concise resume and a summary of relevant coursework or projects.',
    keywords: ['research internship', 'faculty', 'lab', 'assistantship', 'innovation', 'project', 'summer research'],
    isDemo: true,
  },
  {
    id: 'INT-005',
    category: 'Internships',
    question: 'Are virtual or remote internships accepted for academic credit?',
    answer:
      'Demonstration data: Accredited remote or hybrid internships with verifiable organizations are generally accepted provided they involve mentored technical work, meet the minimum hour requirement, and produce a signed completion letter verifiable via official corporate email domain.',
    keywords: ['remote', 'virtual', 'online internship', 'work from home', 'hybrid', 'accepted', 'verified'],
    isDemo: true,
  },

  // 10. Student Services (5)
  {
    id: 'SRV-001',
    category: 'Student Services',
    question: 'How do I request a replacement ID card if mine is lost or damaged?',
    answer:
      'Demonstration data: Report the lost card immediately to the Student Services Desk to deactivate library/hostel access. Submit the Duplicate ID request form on the portal with a recent passport photo and nominal replacement fee receipt; the new card is typically ready within 5 working days.',
    keywords: ['id card', 'lost', 'replacement', 'duplicate', 'damaged', 'deactivate', 'student services'],
    isDemo: true,
  },
  {
    id: 'SRV-002',
    category: 'Student Services',
    question: 'How do I apply for official transcripts, bonafide certificates, or LORs?',
    answer:
      'Demonstration data: Official transcripts, Medium of Instruction certificates, and bonafide letters can be requested via the Documents module on the Student Portal. Letters of Recommendation (LORs) should be requested directly from faculty mentors at least 3 weeks ahead of application deadlines with your resume and statement of purpose.',
    keywords: ['transcripts', 'bonafide', 'lor', 'letter of recommendation', 'certificate', 'medium of instruction'],
    isDemo: true,
  },
  {
    id: 'SRV-003',
    category: 'Student Services',
    question: 'Is free mental health counseling and academic stress support available on campus?',
    answer:
      'Demonstration data: Yes, confidential counseling services are available through the Student Wellness Center located in the Student Activity Block. Students may book one-on-one appointments anonymously via the Wellness Portal or walk in during scheduled afternoon hours for academic, personal, or career stress support.',
    keywords: ['counseling', 'mental health', 'wellness', 'stress', 'therapy', 'confidential', 'support', 'appointment'],
    isDemo: true,
  },
  {
    id: 'SRV-004',
    category: 'Student Services',
    question: 'How do I join student clubs, coding societies, or start a new club?',
    answer:
      'Demonstration data: Club registration fairs are hosted during the first three weeks of the fall semester, and ongoing interest forms remain open on the Campus Life Portal. To propose a new club, submit a charter signed by at least 15 interested students along with a consenting Faculty Coordinator to the Dean of Student Affairs.',
    keywords: ['clubs', 'societies', 'join', 'coding club', 'new club', 'student affairs', 'activities', 'extracurricular'],
    isDemo: true,
  },
  {
    id: 'SRV-005',
    category: 'Student Services',
    question: 'How can students report grievances or anti-ragging incidents confidentially?',
    answer:
      'Demonstration data: The university maintains a zero-tolerance anti-ragging policy. Confidential complaints may be submitted 24/7 through the Grievance Redressal Portal or in person to the Dean of Student Affairs, Anti-Ragging Squad, or Internal Complaints Committee (ICC) with strict confidentiality protections.',
    keywords: ['grievance', 'ragging', 'anti-ragging', 'complaint', 'harassment', 'icc', 'confidential', 'safety', 'report'],
    isDemo: true,
  },
];

export const SAMPLE_DOCUMENTS_RAW: Array<{
  id: string;
  name: string;
  fileType: 'md' | 'txt';
  content: string;
  uploadedAt: string;
}> = [
  {
    id: 'DOC-DEMO-01',
    name: 'Hostel_Guidelines_Demo.md',
    fileType: 'md',
    uploadedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    content: `# Demonstration Hostel Resident Handbook

Notice: This is demonstration policy text bundled with CampusAssist AI for testing client-side document retrieval (RAG).

## Quiet Hours and Study Spaces
Quiet hours in all residential corridors run from 10:30 PM to 6:30 AM Sunday through Thursday. Each hostel wing includes a 24-hour air-conditioned study room equipped with power outlets and campus Wi-Fi.

## Laundry and Appliance Policy
Automated laundry rooms operate on the ground floor between 7:00 AM and 9:00 PM using prepaid student smart cards. High-wattage cooking appliances such as induction stoves, immersion rods, and room heaters are prohibited inside bedrooms due to fire safety standards. Electric kettles up to 1000W are allowed strictly in designated pantry alcoves.

## Check-Out & Summer Storage
Before leaving for summer break, residents must complete room inventory sign-off with the Block Caretaker. Two labeled luggage boxes per resident may be stored in the locked baggage room at no extra charge during the vacation window.`,
  },
  {
    id: 'DOC-DEMO-02',
    name: 'Academic_Calendar_Demo.txt',
    fileType: 'txt',
    uploadedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    content: `DEMONSTRATION ACADEMIC CALENDAR — EVEN SEMESTER (SAMPLE DATA)

Instructional Commencement: January 12
Add/Drop Open Electives Window: January 12 to January 20
Mid-Semester Assessment 1 (Internal): March 2 to March 6
Annual Technical & Cultural Fest (Campus Week): March 20 to March 22
Mid-Semester Assessment 2 (Internal): April 13 to April 17
Last Day of Regular Instruction: April 24
Practical / Laboratory Examinations: April 27 to May 4
End-Semester Theory Examinations: May 7 to May 22
Provisional Result Declaration: June 12
Supplementary Exam Registration Window: June 15 to June 22

Attendance review alerts are sent to students below 75% at the end of Week 6 and Week 10. All medical condonation certificates must be submitted within five working days of resuming classes.`,
  },
];

export const SUGGESTED_QUESTIONS: string[] = [
  'What is the minimum attendance requirement for semester exams?',
  'How do I apply for revaluation or recounting of results?',
  'What are the hostel quiet hours and laundry rules?',
  'How can I get an NOC for an off-campus internship?',
  'When are the Mid-Semester and Theory exams in the calendar?',
  'What merit scholarships are offered to students?',
  'What is the fee refund policy if I withdraw admission?',
  'What are the central library timings and borrowing limits?',
];

export const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  Admissions: 'Eligibility, documents, quotas, branch change',
  Academics: 'Attendance, CGPA, electives, syllabus',
  'Examination Rules': 'Hall tickets, revaluation, backlogs, rules',
  Scholarships: 'Merit waivers, state aid, renewals',
  Placements: 'Drives, eligibility, dream offers, resumes',
  Hostel: 'Rooms, curfew, mess plans, maintenance',
  Fees: 'Payments, late fines, loans, refunds',
  'Campus Facilities': 'Library, Wi-Fi, buses, sports, clinic',
  Internships: 'NOCs, summer credits, research, remote',
  'Student Services': 'ID cards, transcripts, wellness, clubs',
};

export function createSeedQueryLogs(): QueryLogEntry[] {
  const now = Date.now();
  const day = 86400000;
  return [
    {
      id: 'LOG-DEMO-01',
      query: 'What is the minimum attendance for exams?',
      category: 'Academics',
      answered: true,
      processingMethod: 'NLP FAQ Match',
      cosineScore: 0.72,
      threshold: 0.2,
      cleanedTokens: ['minimum', 'attend', 'exam'],
      matchedFaqId: 'ACA-001',
      citedDocName: null,
      feedback: 'up',
      language: 'en',
      timestamp: new Date(now - day * 6 + 3600000 * 2).toISOString(),
    },
    {
      id: 'LOG-DEMO-02',
      query: 'How do I get an NOC for an off-campus internship?',
      category: 'Internships',
      answered: true,
      processingMethod: 'NLP FAQ Match',
      cosineScore: 0.81,
      threshold: 0.2,
      cleanedTokens: ['noc', 'off', 'campu', 'internship'],
      matchedFaqId: 'INT-002',
      citedDocName: null,
      feedback: 'up',
      language: 'en',
      timestamp: new Date(now - day * 5 + 3600000 * 5).toISOString(),
    },
    {
      id: 'LOG-DEMO-03',
      query: 'What are the hostel quiet hours and appliance rules?',
      category: 'Document',
      answered: true,
      processingMethod: 'Document Retrieval',
      cosineScore: 0.64,
      threshold: 0.2,
      cleanedTokens: ['hostel', 'quiet', 'hour', 'applianc', 'rule'],
      matchedFaqId: null,
      citedDocName: 'Hostel_Guidelines_Demo.md',
      feedback: 'up',
      language: 'en',
      timestamp: new Date(now - day * 4 + 3600000 * 3).toISOString(),
    },
    {
      id: 'LOG-DEMO-04',
      query: 'Merit scholarship eligibility and SGPA cutoff',
      category: 'Scholarships',
      answered: true,
      processingMethod: 'Hybrid Gemini',
      cosineScore: 0.61,
      threshold: 0.2,
      cleanedTokens: ['merit', 'scholarship', 'elig', 'sgpa', 'cutoff'],
      matchedFaqId: 'SCH-001',
      citedDocName: null,
      feedback: 'up',
      language: 'en',
      timestamp: new Date(now - day * 3 + 3600000 * 4).toISOString(),
    },
    {
      id: 'LOG-DEMO-05',
      query: 'Can I bring my pet dog to campus hostel?',
      category: 'Unmatched',
      answered: false,
      processingMethod: 'Below Threshold Fallback',
      cosineScore: 0.14,
      threshold: 0.2,
      cleanedTokens: ['bring', 'pet', 'dog', 'campu', 'hostel'],
      matchedFaqId: 'HST-004',
      citedDocName: null,
      feedback: 'down',
      language: 'en',
      timestamp: new Date(now - day * 3 + 3600000 * 6).toISOString(),
    },
    {
      id: 'LOG-DEMO-06',
      query: 'How does the dream offer placement policy work?',
      category: 'Placements',
      answered: true,
      processingMethod: 'NLP FAQ Match',
      cosineScore: 0.77,
      threshold: 0.2,
      cleanedTokens: ['dream', 'offer', 'placement', 'policy', 'work'],
      matchedFaqId: 'PLC-003',
      citedDocName: null,
      feedback: 'up',
      language: 'en',
      timestamp: new Date(now - day * 2 + 3600000 * 1).toISOString(),
    },
    {
      id: 'LOG-DEMO-07',
      query: 'What are the mid-semester exam dates?',
      category: 'Document',
      answered: true,
      processingMethod: 'Document Retrieval',
      cosineScore: 0.58,
      threshold: 0.2,
      cleanedTokens: ['mid', 'semest', 'exam', 'date'],
      matchedFaqId: null,
      citedDocName: 'Academic_Calendar_Demo.txt',
      feedback: null,
      language: 'en',
      timestamp: new Date(now - day * 2 + 3600000 * 7).toISOString(),
    },
    {
      id: 'LOG-DEMO-08',
      query: 'Hall ticket download and name correction steps',
      category: 'Examination Rules',
      answered: true,
      processingMethod: 'NLP FAQ Match',
      cosineScore: 0.69,
      threshold: 0.2,
      cleanedTokens: ['hall', 'ticket', 'download', 'name', 'correct', 'step'],
      matchedFaqId: 'EXM-001',
      citedDocName: null,
      feedback: 'up',
      language: 'en',
      timestamp: new Date(now - day * 1 + 3600000 * 2).toISOString(),
    },
    {
      id: 'LOG-DEMO-09',
      query: 'Late fee penalty for overdue semester tuition',
      category: 'Fees',
      answered: true,
      processingMethod: 'NLP FAQ Match',
      cosineScore: 0.74,
      threshold: 0.2,
      cleanedTokens: ['late', 'fee', 'penalti', 'overdu', 'semest', 'tuition'],
      matchedFaqId: 'FEE-002',
      citedDocName: null,
      feedback: null,
      language: 'en',
      timestamp: new Date(now - day * 1 + 3600000 * 5).toISOString(),
    },
    {
      id: 'LOG-DEMO-10',
      query: 'Campus shuttle bus timings to railway station',
      category: 'Unmatched',
      answered: false,
      processingMethod: 'Below Threshold Fallback',
      cosineScore: 0.16,
      threshold: 0.2,
      cleanedTokens: ['campu', 'shuttl', 'bu', 'time', 'railway', 'station'],
      matchedFaqId: 'FAC-003',
      citedDocName: null,
      feedback: null,
      language: 'en',
      timestamp: new Date(now - 3600000 * 3).toISOString(),
    },
    {
      id: 'LOG-DEMO-11',
      query: 'How to connect laptop to campus Wi-Fi?',
      category: 'Campus Facilities',
      answered: true,
      processingMethod: 'NLP FAQ Match',
      cosineScore: 0.76,
      threshold: 0.2,
      cleanedTokens: ['connect', 'laptop', 'campu', 'wifi'],
      matchedFaqId: 'FAC-002',
      citedDocName: null,
      feedback: 'up',
      language: 'en',
      timestamp: new Date(now - 3600000 * 1.5).toISOString(),
    },
  ];
}
