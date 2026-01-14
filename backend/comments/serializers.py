"""
Serializers for the comments application.
"""
from rest_framework import serializers
from .models import Post, Comment


class CommentSerializer(serializers.ModelSerializer):
    """Serializer for Comment model."""
    
    class Meta:
        model = Comment
        fields = ['id', 'post', 'author', 'text', 'created_at', 'flagged']
        read_only_fields = ['id', 'created_at', 'flagged', 'post']


class PostListSerializer(serializers.ModelSerializer):
    """Serializer for Post list view."""
    comments_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Post
        fields = ['id', 'title', 'body', 'created_at', 'comments_count']
        read_only_fields = ['id', 'created_at']
    
    def get_comments_count(self, obj):
        return obj.comments.count()


class PostDetailSerializer(serializers.ModelSerializer):
    """Serializer for Post detail view with comments."""
    comments = CommentSerializer(many=True, read_only=True)
    
    class Meta:
        model = Post
        fields = ['id', 'title', 'body', 'created_at', 'updated_at', 'comments']
        read_only_fields = ['id', 'created_at', 'updated_at']

