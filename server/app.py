from flask import Flask, request, jsonify
from ultralytics import YOLO
import base64
import cv2
import numpy as np
from io import BytesIO
import re

app = Flask(__name__)

# Cargar modelo YOLO
model = YOLO('yolov8n.pt')  # Cambia a tu modelo entrenado si tienes uno

def extract_base64_from_data_uri(data_uri):
    """Extrae el base64 de un data URI"""
    match = re.search(r'base64,(.+)', data_uri)
    if match:
        return match.group(1)
    return None

def base64_to_image(base64_string):
    """Convierte base64 a imagen numpy"""
    image_data = base64.b64decode(base64_string)
    nparr = np.frombuffer(image_data, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    return img

def image_to_base64(image):
    """Convierte imagen numpy a base64 data URI"""
    _, buffer = cv2.imencode('.png', image)
    img_base64 = base64.b64encode(buffer).decode()
    return f'data:image/png;base64,{img_base64}'

@app.route('/analyze', methods=['POST'])
def analyze_pap_smear():
    try:
        data = request.get_json()
        photo_data_uri = data.get('photoDataUri')
        
        if not photo_data_uri:
            return jsonify({'error': 'photoDataUri is required'}), 400
        
        # Extraer base64 del data URI
        base64_string = extract_base64_from_data_uri(photo_data_uri)
        if not base64_string:
            return jsonify({'error': 'Invalid data URI format'}), 400
        
        # Convertir a imagen
        image = base64_to_image(base64_string)
        if image is None:
            return jsonify({'error': 'Failed to decode image'}), 400
        
        # Procesar con YOLO
        results = model(image)
        
        # Procesar resultados
        analysis_results = []
        annotated_image = image.copy()
        
        for result in results:
            # Obtener las detecciones
            boxes = result.boxes
            class_counts = {}
            
            for box in boxes:
                class_id = int(box.cls)
                class_name = model.names[class_id]
                confidence = float(box.conf)
                
                if class_name not in class_counts:
                    class_counts[class_name] = {'count': 0, 'confidences': []}
                
                class_counts[class_name]['count'] += 1
                class_counts[class_name]['confidences'].append(confidence)
            
            # Crear respuesta con estadísticas
            for class_name, data in class_counts.items():
                avg_confidence = sum(data['confidences']) / len(data['confidences'])
                analysis_results.append({
                    'class': class_name,
                    'count': data['count'],
                    'statisticalValues': f'Avg confidence: {avg_confidence:.2f}',
                    'location': 'Distributed across image'
                })
            
            # Dibujar anotaciones en la imagen
            annotated = result.plot()
            annotated_image = annotated
        
        # Convertir imagen anotada a base64
        annotated_base64 = image_to_base64(annotated_image)
        
        return jsonify({
            'analysisResults': analysis_results,
            'annotatedImage': annotated_base64
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(host='localhost', port=5000, debug=True)