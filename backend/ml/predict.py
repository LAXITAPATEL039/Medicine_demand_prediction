import sys
import json
import joblib
import pandas as pd
from datetime import datetime, timedelta
import os

def predict_demand():
    try:
        # Load the model
        model_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'model.pkl')
        if not os.path.exists(model_path):
            print(json.dumps({'error': 'Model not trained yet.'}))
            sys.exit(1)
            
        model_data = joblib.load(model_path)
        model = model_data['model']
        features = model_data['features']
        medicines = model_data['medicines']
        
        # We will forecast for the next 30 days
        start_date = datetime.now()
        forecast = []
        
        # We simulate that lag_sales_1 is approx 30 to start for all
        current_lag = {med: 30 for med in medicines}
        
        for i in range(30):
            current_date = start_date + timedelta(days=i)
            day_forecast = {
                'date': current_date.strftime('%Y-%m-%d'),
                'predictions': []
            }
            
            for med in medicines:
                # Prepare feature dictionary initialized to 0
                feature_dict = {f: 0 for f in features}
                
                # Set time features
                feature_dict['year'] = current_date.year
                feature_dict['month'] = current_date.month
                feature_dict['day'] = current_date.day
                feature_dict['weekday'] = current_date.weekday()
                feature_dict['lag_sales_1'] = current_lag[med]
                
                # Set one-hot encoded medicine
                med_feature = f'medicine_{med}'
                if med_feature in feature_dict:
                    feature_dict[med_feature] = 1
                    
                # Create DataFrame with exactly the same column order
                X = pd.DataFrame([feature_dict])[features]
                
                # Predict
                prediction = model.predict(X)[0]
                pred_val = int(round(prediction))
                
                day_forecast['predictions'].append({
                    'medicine': med,
                    'predicted_quantity': pred_val
                })
                
                # Update lag for next day's prediction of this medicine
                current_lag[med] = pred_val
                
            forecast.append(day_forecast)
            
        # Aggregate totals for the 30 days
        total_predictions = {med: 0 for med in medicines}
        for day in forecast:
            for p in day['predictions']:
                total_predictions[p['medicine']] += p['predicted_quantity']
                
        result = {
            'status': 'success',
            'daily_forecast': forecast,
            'totals': [{'medicine': k, 'predicted_quantity': v} for k, v in total_predictions.items()]
        }
        
        print(json.dumps(result))
        
    except Exception as e:
        print(json.dumps({'error': str(e)}))
        sys.exit(1)

if __name__ == '__main__':
    predict_demand()
