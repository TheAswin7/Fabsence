from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AttendanceSessionViewSet, AttendanceRecordUpdateView,
    StudentAttendanceSummaryView, SessionExcelExportView,
    StudentFaceProfileView, FaceRosterView, YOLOFaceAnalysisView,
)

router = DefaultRouter()
router.register(r'sessions', AttendanceSessionViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('records/<str:pk>', AttendanceRecordUpdateView.as_view()),
    path('student/<str:studentId>', StudentAttendanceSummaryView.as_view()),
    path('sessions/<str:pk>/export/excel', SessionExcelExportView.as_view()),
    path('students/<str:student_id>/face-profile', StudentFaceProfileView.as_view()),
    path('face-roster', FaceRosterView.as_view()),
    path('analyze-face', YOLOFaceAnalysisView.as_view()),
]
