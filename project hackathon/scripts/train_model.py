#!/usr/bin/env python3
import json
import os
import pandas as pd
from sklearn.linear_model import LogisticRegression

DATA = os.path.join(os.getcwd(), 'data', 'hr_promotion.csv')
OUT = os.path.join(os.getcwd(), 'data', 'model_coeffs.json')

if not os.path.exists(DATA):
    raise FileNotFoundError('Place dataset at data/hr_promotion.csv')

df = pd.read_csv(DATA)
required = ['tasks_completed','quality_score','decision_impact','deep_work_hours','stress_level','is_promoted']
for col in required:
    if col not in df.columns:
        raise ValueError(f'Missing column {col}')

X = df[['tasks_completed','quality_score','decision_impact','deep_work_hours','stress_level']].fillna(0)
y = df['is_promoted'].astype(int)

model = LogisticRegression(max_iter=1000)
model.fit(X, y)

payload = {
    'intercept': float(model.intercept_[0]),
    'coefficients': {k: float(v) for k, v in zip(X.columns.tolist(), model.coef_[0].tolist())},
}

with open(OUT, 'w', encoding='utf-8') as f:
    json.dump(payload, f, indent=2)

print(f'Wrote model coefficients to {OUT}')
