"""
Admin configuration for comments app.
"""
from django.contrib import admin
from .models import Post, Comment


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    """Admin interface for Post model."""
    list_display = ['title', 'created_at', 'updated_at']
    search_fields = ['title', 'body']
    list_filter = ['created_at']


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    """Admin interface for Comment model."""
    list_display = ['author', 'post', 'created_at', 'flagged']
    list_filter = ['flagged', 'created_at']
    search_fields = ['author', 'text']
    actions = ['mark_as_safe', 'mark_as_flagged']
    
    def mark_as_safe(self, request, queryset):
        """Mark selected comments as safe."""
        queryset.update(flagged=False)
    mark_as_safe.short_description = "Mark as safe"
    
    def mark_as_flagged(self, request, queryset):
        """Flag selected comments for review."""
        queryset.update(flagged=True)
    mark_as_flagged.short_description = "Flag for review"

