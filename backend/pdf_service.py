from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.platypus import Table, TableStyle
from typing import Dict, Any, Optional
import io

class PDFExportService:
    def generate_project_pdf(
        self,
        project: Dict[str, Any],
        survey: Optional[Dict[str, Any]],
        recommendation: Optional[Dict[str, Any]],
        bom: Optional[Dict[str, Any]]
    ) -> bytes:
        """
        Generate a PDF document for the project
        """
        buffer = io.BytesIO()
        c = canvas.Canvas(buffer, pagesize=A4)
        width, height = A4
        
        # Page 1: Title and Project Info
        self._draw_header(c, "GreenMind - Проект ландшафтного дизайна")
        
        y_position = height - 4*cm
        
        # Project details
        c.setFont("Helvetica-Bold", 16)
        c.drawString(2*cm, y_position, project.get('name', 'Без названия'))
        y_position -= 1.5*cm
        
        c.setFont("Helvetica", 11)
        details = [
            f"Местоположение: {project.get('location', 'Не указано')}",
            f"Площадь: {project.get('area_m2', 0)} м²",
            f"Стиль: {project.get('style', 'Не указан')}",
            f"Бюджет: {project.get('budget', 0):,.0f} KZT"
        ]
        
        for detail in details:
            c.drawString(2*cm, y_position, detail)
            y_position -= 0.8*cm
        
        # Survey information
        if survey:
            y_position -= 1*cm
            c.setFont("Helvetica-Bold", 14)
            c.drawString(2*cm, y_position, "Условия участка")
            y_position -= 1*cm
            
            c.setFont("Helvetica", 11)
            survey_details = [
                f"Тип почвы: {survey.get('soil_type', 'Не указан')}",
                f"pH: {survey.get('ph', 'Не указан')}",
                f"Дренаж: {survey.get('drainage', 'Не указан')}",
                f"Освещение: {survey.get('sun_exposure', 'Не указано')}",
                f"Уровень ухода: {survey.get('maintenance_level', 'Средний')}"
            ]
            
            for detail in survey_details:
                c.drawString(2*cm, y_position, detail)
                y_position -= 0.8*cm
        
        c.showPage()
        
        # Page 2: Recommendations
        if recommendation and recommendation.get('items'):
            self._draw_header(c, "Рекомендации по растениям")
            
            y_position = height - 4*cm
            
            for i, item in enumerate(recommendation['items'], 1):
                if y_position < 3*cm:
                    c.showPage()
                    self._draw_header(c, "Рекомендации по растениям (продолжение)")
                    y_position = height - 4*cm
                
                c.setFont("Helvetica-Bold", 12)
                c.drawString(2*cm, y_position, f"{i}. Растение ID: {item.get('plant_id')}")
                y_position -= 0.8*cm
                
                c.setFont("Helvetica", 10)
                c.drawString(2.5*cm, y_position, f"Количество: {item.get('qty', 1)} шт.")
                y_position -= 0.6*cm
                
                # Wrap reason text
                reason = item.get('reason', '')
                wrapped_reason = self._wrap_text(reason, 80)
                for line in wrapped_reason:
                    c.drawString(2.5*cm, y_position, line)
                    y_position -= 0.5*cm
                
                if item.get('placement_hint'):
                    c.setFont("Helvetica-Oblique", 10)
                    c.drawString(2.5*cm, y_position, f"Размещение: {item['placement_hint']}")
                    y_position -= 0.5*cm
                
                y_position -= 0.5*cm
            
            c.showPage()
        
        # Page 3: BOM/Estimate
        if bom and bom.get('lines'):
            self._draw_header(c, "Ведомость и смета")
            
            y_position = height - 4*cm
            
            # Prepare table data
            table_data = [["Название", "Кол-во", "Цена", "Сумма"]]
            for line in bom['lines']:
                table_data.append([
                    line['plant_name'][:30],
                    str(line['qty']),
                    f"{line['unit_price']:,.0f}",
                    f"{line['total']:,.0f}"
                ])
            
            table_data.append(["", "", "Итого:", f"{bom['total']:,.0f} {bom['currency']}"])
            
            # Create table
            table = Table(table_data, colWidths=[8*cm, 2*cm, 3*cm, 3*cm])
            table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2F4F4F')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('ALIGN', (1, 0), (-1, -1), 'RIGHT'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 11),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                ('BACKGROUND', (0, 1), (-1, -2), colors.beige),
                ('GRID', (0, 0), (-1, -1), 1, colors.black),
                ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
                ('BACKGROUND', (0, -1), (-1, -1), colors.HexColor('#DFFF00')),
            ]))
            
            table.wrapOn(c, width, height)
            table.drawOn(c, 2*cm, y_position - len(table_data)*1.2*cm)
        
        c.save()
        buffer.seek(0)
        return buffer.read()
    
    def _draw_header(self, c, title: str):
        """Draw page header"""
        width, height = A4
        
        # Logo/Brand
        c.setFillColor(colors.HexColor('#2F4F4F'))
        c.setFont("Helvetica-Bold", 20)
        c.drawString(2*cm, height - 2*cm, "GreenMind")
        
        # Title
        c.setFont("Helvetica", 14)
        c.setFillColor(colors.HexColor('#5A5A5A'))
        c.drawString(2*cm, height - 2.8*cm, title)
        
        # Line
        c.setStrokeColor(colors.HexColor('#E5E5E0'))
        c.line(2*cm, height - 3*cm, width - 2*cm, height - 3*cm)
        
        c.setFillColor(colors.black)
    
    def _wrap_text(self, text: str, max_length: int) -> list:
        """Wrap text to fit width"""
        words = text.split()
        lines = []
        current_line = []
        current_length = 0
        
        for word in words:
            if current_length + len(word) + 1 <= max_length:
                current_line.append(word)
                current_length += len(word) + 1
            else:
                if current_line:
                    lines.append(' '.join(current_line))
                current_line = [word]
                current_length = len(word)
        
        if current_line:
            lines.append(' '.join(current_line))
        
        return lines
