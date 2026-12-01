import type {
  InterviewMistake,
  JobApplication,
} from '../types/career';

function daysAgoIso(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const DEFAULT_RESUME_SKILLS: string[] = [
  'SQL',
  'Python',
  'Pandas',
  'NumPy',
  'Power BI',
  'DAX',
  'Excel',
  'Data Visualization',
  'Statistics',
  'PostgreSQL',
  'Git',
  'TypeScript',
  'React',
  'REST APIs',
];

export const DEFAULT_RESUME_TEXT = `Ananya Sharma — Data Analyst & Analytics Software Engineer
Summary: Detail-oriented Data Analyst & Frontend-savvy engineer skilled in SQL, Python (Pandas, NumPy), Power BI (DAX, Power Query), Excel, PostgreSQL, and statistical analysis. Built automated KPI dashboards, cohort retention models, and responsive React + TypeScript reporting tools.
Core Skills: SQL, PostgreSQL, Python, Pandas, NumPy, Power BI, DAX, Excel, Statistics, Data Visualization, Data Modeling, Git, GitHub, TypeScript, React, REST APIs, Agile.
Projects:
- Revenue & Cohort Intelligence Dashboard: Engineered PostgreSQL views and Power BI DAX measures to track retention, funnel conversion, and regional GMV across 120K+ orders.
- Automated Data Quality Pipeline: Wrote Python Pandas validation scripts reducing weekly reporting prep time by 65%.
- Interactive Executive Portal: Built a React and TypeScript analytics view consuming REST APIs with clean KPI cards and responsive charts.`;

export function createSeedApplications(): JobApplication[] {
  return [
    {
      id: 'job-zomato-01',
      company: 'Zomato',
      role: 'Junior Analytics Engineer',
      portal: 'LinkedIn',
      stage: 'Offer',
      appliedDate: daysAgoIso(22),
      lastFollowUpDate: daysAgoIso(14),
      location: 'Gurugram (Hybrid)',
      compensation: '14 LPA',
      recruiterName: 'Rhea Kapoor',
      recruiterEmail: 'rhea.kapoor@zomato.com',
      jobUrl: 'https://www.linkedin.com/jobs/',
      jobDescription:
        'We are seeking a Junior Analytics Engineer to build scalable reporting models and stakeholder dashboards. Required skills: SQL, PostgreSQL, Python, Pandas, NumPy, Power BI, DAX, Data Modeling, Statistics, and Git. Experience automating KPI reporting, cohort analysis, and partnering with product teams using Excel and Data Visualization is strongly valued. Exposure to dbt or REST APIs is a nice-to-have.',
      notes: 'Final offer call completed; reviewing compensation breakdown and joining date.',
    },
    {
      id: 'job-nykaa-02',
      company: 'Nykaa',
      role: 'Business Intelligence Analyst',
      portal: 'LinkedIn',
      stage: 'Interview',
      appliedDate: daysAgoIso(16),
      lastFollowUpDate: daysAgoIso(8),
      location: 'Mumbai (Hybrid)',
      compensation: '11.5 LPA',
      recruiterName: 'Meera Nair',
      recruiterEmail: 'meera.nair@nykaa.com',
      jobUrl: 'https://www.linkedin.com/jobs/',
      jobDescription:
        'Join Nykaa Beauty Analytics to uncover merchandising, conversion, and customer retention trends. Key requirements: SQL, Power BI, DAX, Power Query, Excel, Python, Pandas, Statistics, and Data Visualization. You will build executive dashboards, define data modeling standards, and run A/B testing readouts with category managers.',
      notes: 'Panel round focused on SQL window functions and Power BI row-level security.',
    },
    {
      id: 'job-meesho-03',
      company: 'Meesho',
      role: 'Product Data Analyst',
      portal: 'Naukri',
      stage: 'Assessment',
      appliedDate: daysAgoIso(10),
      location: 'Bengaluru (Hybrid)',
      compensation: '12 LPA',
      recruiterName: 'Siddharth Verma',
      recruiterEmail: 'siddharth.v@meesho.com',
      jobUrl: 'https://www.naukri.com/',
      jobDescription:
        'Meesho is hiring a Product Data Analyst to drive marketplace funnel optimization and seller growth experiments. Must-have skills: SQL, Python, Pandas, Statistics, Hypothesis Testing, A/B Testing, Excel, Data Visualization, and Tableau or Power BI. Familiarity with BigQuery and ETL workflows is an advantage.',
      notes: 'Submitted take-home SQL + funnel case study; waiting for recruiter feedback.',
    },
    {
      id: 'job-deloitte-04',
      company: 'Deloitte USI',
      role: 'Analyst — Data & Reporting',
      portal: 'Superset',
      stage: 'Assessment',
      appliedDate: daysAgoIso(8),
      location: 'Hyderabad (Hybrid)',
      compensation: '9.5 LPA',
      recruiterName: 'Anjali Menon',
      recruiterEmail: 'amenon@deloitte.com',
      jobUrl: 'https://joinsuperset.com/',
      jobDescription:
        'Work with global advisory engagements to deliver financial and operational intelligence. Core capabilities: SQL, Excel, Power BI, DAX, Python, Data Modeling, ETL, Git, and Agile delivery. Knowledge of Snowflake and Tableau helps accelerate client migrations.',
      notes: 'Completed campus assessment test; follow-up email due this week.',
    },
    {
      id: 'job-razorpay-05',
      company: 'Razorpay',
      role: 'Associate Data Analyst',
      portal: 'Naukri',
      stage: 'Applied',
      appliedDate: daysAgoIso(11),
      location: 'Bengaluru',
      compensation: '11 LPA',
      recruiterName: 'Karthik Rao',
      recruiterEmail: 'karthik.rao@razorpay.com',
      jobUrl: 'https://www.naukri.com/',
      jobDescription:
        'Analyze merchant payment success rates, checkout drop-offs, and risk signals across fintech products. Requirements: SQL, Python, Pandas, Statistics, A/B Testing, Google Analytics, Tableau, Snowflake, and ETL pipelines. Strong communication and dashboard storytelling required.',
      notes: 'Applied with tailored fintech portfolio link.',
    },
    {
      id: 'job-swiggy-06',
      company: 'Swiggy',
      role: 'Business Analyst Intern',
      portal: 'Internshala',
      stage: 'Applied',
      appliedDate: daysAgoIso(9),
      location: 'Bengaluru (Remote-first)',
      compensation: '35,000 / mo',
      recruiterName: 'Divya Iyer',
      recruiterEmail: 'divya.iyer@swiggy.in',
      jobUrl: 'https://internshala.com/',
      jobDescription:
        'Support Instamart demand forecasting and delivery SLA tracking. Required: SQL, Excel, Python, Pandas, Power BI, Data Visualization, Statistics, and Looker. Bonus points for BigQuery and A/B Testing familiarity.',
      notes: 'Application viewed on portal 6 days ago; ready for polite follow-up.',
    },
    {
      id: 'job-freshworks-07',
      company: 'Freshworks',
      role: 'Software Engineer — Data Platform',
      portal: 'Superset',
      stage: 'Applied',
      appliedDate: daysAgoIso(3),
      location: 'Chennai',
      compensation: '13.5 LPA',
      recruiterName: 'Pranav Krishnan',
      recruiterEmail: 'pranav.k@freshworks.com',
      jobUrl: 'https://joinsuperset.com/',
      jobDescription:
        'Build distributed ingestion pipelines and cloud data services at scale. Required skills: Python, SQL, PySpark, Apache Airflow, Snowflake, Docker, Kubernetes, AWS, CI/CD, and Kafka/ETL orchestration. Experience with Java or Go and System Design is preferred.',
      notes: 'Stretch platform engineering role to benchmark cloud/infra skill gaps.',
    },
    {
      id: 'job-zepto-08',
      company: 'Zepto',
      role: 'Growth & Retention Analyst',
      portal: 'Internshala',
      stage: 'Wishlist',
      appliedDate: daysAgoIso(2),
      location: 'Mumbai',
      compensation: '10.5 LPA',
      recruiterName: 'Neha Deshmukh',
      jobUrl: 'https://internshala.com/',
      jobDescription:
        'Partner with CRM and growth marketing teams to measure campaign lift and 10-minute delivery retention. Skills: SQL, Python, Pandas, Excel, Tableau, A/B Testing, Hypothesis Testing, Google Analytics, and dbt.',
      notes: 'Saving JD to tailor resume summary around A/B testing & retention cohorts before applying.',
    },
  ];
}

export function createSeedPrepEntries(): InterviewMistake[] {
  return [
    {
      id: 'prep-sql-01',
      title: 'SQL Window Functions: DENSE_RANK vs ROW_NUMBER on Ties',
      category: 'SQL',
      companyContext: 'Nykaa BI Technical Round',
      mistakeMade:
        'Used ROW_NUMBER() to fetch top 3 products per category, which dropped tied revenue items during the live coding prompt.',
      correctionNote:
        'Use DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue DESC) <= 3 whenever ties should share the same rank without skipping numbers.',
      status: 'Needs Revision',
      updatedAt: daysAgoIso(2),
    },
    {
      id: 'prep-python-02',
      title: 'Pandas Chained Indexing & SettingWithCopyWarning',
      category: 'Python',
      companyContext: 'Meesho Take-Home Review',
      mistakeMade:
        'Filtered a DataFrame and assigned a new column directly via df[df.active]["flag"] = 1 instead of explicit .loc indexing.',
      correctionNote:
        'Always mutate filtered slices using df.loc[mask, "flag"] = 1 or call .copy() upfront to guarantee deterministic DataFrame updates.',
      status: 'Mastered',
      updatedAt: daysAgoIso(4),
    },
    {
      id: 'prep-pbi-03',
      title: 'DAX CALCULATE Filter Context Override Trap',
      category: 'Power BI',
      companyContext: 'Zomato Analytics Mock',
      mistakeMade:
        'Forgot to wrap ALL(DateTable) inside CALCULATE when computing Year-to-Date market share percentage.',
      correctionNote:
        'Pair DIVIDE([Current Sales], CALCULATE([Current Sales], ALLSELECTED(Products))) so visual slicers stay respected while removing row-level category filters.',
      status: 'Needs Revision',
      updatedAt: daysAgoIso(1),
    },
    {
      id: 'prep-dsa-04',
      title: 'Sliding Window Invariant for Subarray Frequency Problems',
      category: 'DSA/Core',
      companyContext: 'Freshworks Online Assessment',
      mistakeMade:
        'Reset the frequency HashMap inside the outer loop, turning an O(N) sliding window into an O(N^2) scan that timed out on large inputs.',
      correctionNote:
        'Maintain a single HashMap and shrink the left pointer incrementally in a while loop while updating distinct count in O(1) per step.',
      status: 'Mastered',
      updatedAt: daysAgoIso(5),
    },
  ];
}
