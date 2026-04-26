import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
import joblib
import os
import random
from datetime import datetime, timedelta

def generate_synthetic_data(num_days=180):
    medicines = ['Paracetamol 500mg', 'Amoxicillin 250mg', 'Ibuprofen 400mg', 'Cetirizine 10mg', 'Omeprazole 20mg']
    data = []
    
    start_date = datetime.now() - timedelta(days=num_days)
    
    # Store previous day sales for lag feature
    prev_sales = {med: random.randint(10, 50) for med in medicines}
    
    for i in range(num_days):
        current_date = start_date + timedelta(days=i)
        year = current_date.year
        month = current_date.month
        day = current_date.day
        weekday = current_date.weekday()
        
        for med in medicines:
            # Baseline sales
            base_sales = random.randint(10, 50)
            
            # Weekend effect (higher sales on weekends)
            if weekday >= 5:
                base_sales += random.randint(10, 30)
                
            # Seasonality effect (e.g. Paracetamol higher in winter/monsoon)
            if med == 'Paracetamol 500mg' and month in [6, 7, 8, 12, 1]:
                base_sales += random.randint(20, 50)
                
            # Autoregressive effect
            actual_sales = int(0.7 * base_sales + 0.3 * prev_sales[med])
            lag_sales_1 = prev_sales[med]
            
            # Add to dataset
            data.append({
                'medicine': med,
                'year': year,
                'month': month,
                'day': day,
                'weekday': weekday,
                'lag_sales_1': lag_sales_1,
                'sales': actual_sales
            })
            
            prev_sales[med] = actual_sales
            
    return pd.DataFrame(data)

def train_and_save_model():
    print("Generating synthetic historical sales data...")
    df = generate_synthetic_data()
    
    # One-hot encode medicine names
    df_encoded = pd.get_dummies(df, columns=['medicine'])
    
    X = df_encoded.drop('sales', axis=1)
    y = df_encoded['sales']
    
    print("Training Random Forest Regressor...")
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X, y)
    
    # Save the model and the feature columns
    model_data = {
        'model': model,
        'features': list(X.columns),
        'medicines': ['Paracetamol 500mg', 'Amoxicillin 250mg', 'Ibuprofen 400mg', 'Cetirizine 10mg', 'Omeprazole 20mg']
    }
    
    os.makedirs(os.path.dirname(os.path.abspath(__file__)), exist_ok=True)
    model_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'model.pkl')
    
    joblib.dump(model_data, model_path)
    print(f"✅ Model successfully trained and saved to {model_path}")

if __name__ == '__main__':
    train_and_save_model()
