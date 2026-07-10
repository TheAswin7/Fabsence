from django.urls import path
from .views import (
    AttendanceReportView, MonthlyReportView, PDFExportView, ExcelExportView,
    TrendDataView, TrendChartView,
)

urlpatterns = [
    path('attendance', AttendanceReportView.as_view(), name='attendance_report'),
    path('monthly', MonthlyReportView.as_view(), name='monthly_report'),
    path('trend', TrendDataView.as_view(), name='trend_data'),
    path('trend-chart.png', TrendChartView.as_view(), name='trend_chart'),
    path('export/pdf', PDFExportView.as_view(), name='export_pdf'),
    path('export/excel', ExcelExportView.as_view(), name='export_excel'),
]
