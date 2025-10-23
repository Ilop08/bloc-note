from django.db import models
from django.conf import settings

class Note(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notes')
    title = models.CharField(max_length=200, blank=True, default='')
    content = models.TextField(blank=True, default='')
    Images = models.ImageField(upload_to='images/', null=True, blank=True)
    background_color = models.CharField(max_length=7, default='#ffffff')
    is_archived = models.BooleanField(default=False, db_index=True)
    is_pinned = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return self.title or f"Note {self.pk}"


# Create your models here.
