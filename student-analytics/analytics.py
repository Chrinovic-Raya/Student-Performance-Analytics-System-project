import pandas as pd
SUBJECTS=['math','science','english','computing']
REQUIRED=['student_id','name','class','attendance',*SUBJECTS]
def clean(source):
    df=pd.read_csv(source,dtype=str)
    df.columns=df.columns.str.strip().str.lower()
    missing=set(REQUIRED)-set(df.columns)
    if missing: raise ValueError('Missing columns: '+', '.join(sorted(missing)))
    df=df[REQUIRED].copy(); original=len(df)
    for c in REQUIRED: df[c]=df[c].str.strip()
    for c in ['attendance',*SUBJECTS]:
        df[c]=pd.to_numeric(df[c],errors='coerce'); df[c]=df[c].where(df[c].between(0,100))
    df=df.replace('',None).dropna().drop_duplicates('student_id')
    if df.empty: raise ValueError('No valid student records found.')
    df['average']=df[SUBJECTS].mean(axis=1).round(2)
    df['status']=df[SUBJECTS].ge(50).all(axis=1).map({True:'Pass',False:'Fail'})
    df['risk']=((df.status=='Fail') | (df.attendance<75))
    return df, original-len(df)
def summarize(df):
    n=len(df); passed=int(df.status.eq('Pass').sum())
    return dict(total=n,average=round(df.average.mean(),1),pass_rate=round(100*passed/n,1),attendance=round(df.attendance.mean(),1),passed=passed,failed=n-passed,risk=int(df.risk.sum()),subjects={s:round(df[s].mean(),1) for s in SUBJECTS},subject_fails={s:int(df[s].lt(50).sum()) for s in SUBJECTS},grades={label:int(mask.sum()) for label,mask in [('0–49',df.average<50),('50–59',df.average.between(50,60,inclusive='left')),('60–69',df.average.between(60,70,inclusive='left')),('70–79',df.average.between(70,80,inclusive='left')),('80–100',df.average>=80)]},classes=df.groupby('class').average.mean().round(1).to_dict(),correlation=None if pd.isna(df.attendance.corr(df.average)) else round(df.attendance.corr(df.average),2),records=df.to_dict('records'))
