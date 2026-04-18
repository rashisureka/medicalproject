"""
URL routing for the providers API.
"""
from django.urls import path
from . import views

urlpatterns = [
    # --- Existing ---
    path("doctors/", views.DoctorListView.as_view(), name="doctor-list"),
    path("hospitals/", views.HospitalListView.as_view(), name="hospital-list"),
    path("specializations/", views.SpecializationListView.as_view(), name="specialization-list"),
    path("cities/", views.CityListView.as_view(), name="city-list"),

    # --- NEW: Cost Estimate ---
    path("cost-estimate/", views.CostEstimateView.as_view(), name="cost-estimate"),
    path("cost-estimate/compare/", views.CostEstimateCompareView.as_view(), name="cost-estimate-compare"),

    # --- NEW: Orchestration ---
    path("orchestrate/", views.OrchestrationView.as_view(), name="orchestrate"),

    # --- NEW: Reference Data ---
    path("conditions/", views.ConditionListView.as_view(), name="condition-list"),
    path("procedures/", views.ProcedureListView.as_view(), name="procedure-list"),
    path("hospitals-by-procedure/", views.HospitalsByProcedureView.as_view(), name="hospitals-by-procedure"),
]
