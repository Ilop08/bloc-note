from django.urls import path 
from . import views

urlpatterns = [
    path('', views.ma_vue, name='home'),
    path('notes/<int:id>/edit/', views.edit_note, name='edit_note'),
    path('update_background/', views.update_background, name='update_background'),
    path('update_note_image/', views.update_note_image, name='update_note_image'),
    path('toggle_pin/<int:note_id>/', views.toggle_pin, name='toggle_pin'),
    path('archive/', views.archive_view, name='archive'),
    path('update_note_archive/', views.update_note_archive, name='update_note_archive'),
    path('register/', views.register_view, name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
]