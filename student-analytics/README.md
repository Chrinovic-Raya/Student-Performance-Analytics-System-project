# Scholar Analytics — Vercel edition
Student performance analytics with Flask, Pandas and JavaScript. Synthetic demo data loads automatically. CSV uploads are processed per request; results stay in the current browser page and are not persisted. Refresh or Reset demo restores the sample. Use only synthetic or anonymized data. Maximum upload 3 MB / 5,000 valid records.

## Local setup
`python -m venv .venv` then activate the environment, `pip install -r requirements.txt`, and `python app.py`. Open http://127.0.0.1:5000.

## Vercel
Push this folder to GitHub, import it at https://vercel.com/new, select Flask if not automatically detected, leave build/output overrides unset, and deploy. Python 3.12 is specified. No database or environment variables required. Static assets are in public/static.

## Data and analysis
Required CSV columns: student_id,name,class,attendance,math,science,english,computing. Scores 0–100. Invalid and duplicate records removed. Pass requires all four subjects >=50; risk means failure or attendance below 75. Pearson correlation is descriptive, not causal. Export cleaned CSV or print/save PDF. Run `python -m unittest discover -s tests` for analytics tests.
