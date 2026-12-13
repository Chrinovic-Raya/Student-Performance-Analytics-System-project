# Scholar — Student Performance Analytics System

An interactive data analytics application that transforms raw student performance records into academic KPIs, visualizations and actionable insights.

[**Live Demo**](https://student-performance-analytics-snowy.vercel.app) | [Portfolio](https://www.chrinovic.dev/) | [LinkedIn](https://www.linkedin.com/in/chrinovic-raya-tshiwaya-19943b325/)

## Project overview

Educational institutions need to identify underperforming students, monitor academic outcomes and understand attendance patterns. Scholar provides a lightweight dashboard for exploring these questions using CSV data, without requiring a database or manual spreadsheet calculations.

## Features

- CSV ingestion, schema validation, missing-value handling and deduplication.
- KPI reporting: student count, average mark, pass rate and attendance.
- Subject averages, class comparisons, grade distribution and pass/fail breakdown.
- Attendance versus achievement scatter plot and Pearson correlation.
- At-risk student identification, searchable records, filters, sorting and pagination.
- Cleaned CSV export and browser-based print / Save as PDF reporting.
- Preloaded synthetic demonstration dataset and reset functionality.

## Technology stack

| Layer | Technology |
|---|---|
| Data processing | Python, Pandas |
| Backend | Flask |
| Frontend | HTML, CSS, JavaScript |
| Visualization | SVG and CSS |
| Deployment | Vercel |
| Version control | Git, GitHub |

## Analytics methodology

1. Ingest CSV records and normalize column names and whitespace.
2. Convert attendance and marks to numeric values; reject values outside 0–100.
3. Remove incomplete or invalid records and duplicate student IDs (keep first valid record).
4. Calculate per-student averages and classify academic outcomes.
5. Aggregate subject and class performance and calculate Pearson correlation.
6. Present results through dashboard visualizations and exportable records.

| Metric | Definition |
|---|---|
| Average mark | Mean of the four subject marks, averaged across valid students |
| Pass rate | Percentage of valid students scoring at least 50 in every subject |
| Attendance | Mean attendance percentage |
| At risk | Failed at least one subject or attendance below 75% |
| Correlation | Pearson correlation between attendance and average marks; not evidence of causation |

## Architecture

```mermaid
flowchart LR
    A[CSV dataset] --> B[Flask API]
    B --> C[Pandas cleaning and analysis]
    C --> D[JSON results]
    D --> E[Interactive dashboard]
    E --> F[CSV export and printable report]
```

## Repository structure

```text
.
├── README.md
├── Notes/
└── student-analytics/
    ├── app.py
    ├── analytics.py
    ├── requirements.txt
    ├── data/sample.csv
    ├── templates/index.html
    ├── public/static/
    │   ├── style.css
    │   └── app.js
    └── tests/test_analytics.py
```

## Dataset format

Required CSV columns:

```csv
student_id,name,class,attendance,math,science,english,computing
S001,Demo Student,A,90,80,70,75,85
```

All marks and attendance values must be between 0 and 100. Use synthetic or anonymized data only. Uploads are limited to 3 MB per request and 5,000 valid records. Results are held in the current browser page rather than permanently stored; refreshing restores demo data.

## Run locally

From the repository root (Windows):

```powershell
cd student-analytics
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python app.py
```

Open http://127.0.0.1:5000.

Run the included analytics unit tests:

```powershell
.venv\Scripts\python -m unittest discover -s tests
```

## Deployment

The application is configured for Vercel with Flask, Python 3.12 and root directory `student-analytics`. No database or environment variables are required. Git pushes to the connected production branch trigger deployments.

## Limitations and future improvements

The demo data is synthetic and findings are illustrative, not conclusions about real students. The current dataset is cross-sectional and cannot establish historical trends or causality. The risk threshold is a simple rule, not a predictive model. Future improvements include public real-world datasets, SQL analysis, historical reporting and expanded automated testing.

## Author

Chrinovic Raya Tshiwaya — Computer Engineering graduate portfolio project.
