import unittest,io
from analytics import clean,summarize
class AnalyticsTests(unittest.TestCase):
 def test_clean(self):
  df,n=clean(io.StringIO('student_id,name,class,attendance,math,science,english,computing\n1,A,X,90,50,60,70,80\n2,B,X,70,49,80,90,90\n2,B,X,70,49,80,90,90\n3,C,X,110,50,50,50,50\n'))
  self.assertEqual(n,2); self.assertEqual(summarize(df)['pass_rate'],50); self.assertEqual(summarize(df)['risk'],1)
 def test_missing(self):
  with self.assertRaises(ValueError): clean(io.StringIO('name\nA\n'))
if __name__=='__main__': unittest.main()
