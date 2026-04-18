"""
URL routing for the providers API.
"""
from django.urls import path
from . import views

urlpatterns = [
    path("doctors/", views.DoctorListView.as_view(), name="doctor-list"),
    path("hospitals/", views.HospitalListView.as_view(), name="hospital-list"),
    path("specializations/", views.SpecializationListView.as_view(), name="specialization-list"),
    path("cities/", views.CityListView.as_view(), name="city-list"),
]
