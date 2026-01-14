"""
Views for the comments application.
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import Post, Comment
from .serializers import (
    PostListSerializer,
    PostDetailSerializer,
    CommentSerializer
)
from .classifier import get_classifier


class PostViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Post model.
    
    Provides list and retrieve actions for blog posts.
    """
    queryset = Post.objects.all()
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return PostDetailSerializer
        return PostListSerializer
    
    @action(detail=True, methods=['post'])
    def add_comment(self, request, pk=None):
        """
        Add a comment to a post with automatic classification.
        
        POST /api/posts/{id}/add_comment/
        Body: {"author": "John", "text": "Great post!"}
        """
        post = self.get_object()
        serializer = CommentSerializer(data=request.data)
        
        if serializer.is_valid():
            # Get the comment text
            comment_text = serializer.validated_data['text']
            
            # Classify the comment
            classifier = get_classifier()
            classification = classifier.classify(comment_text)
            
            # Save with flagged status
            comment = serializer.save(
                post=post,
                flagged=(classification == "needs_review")
            )
            
            return Response(
                CommentSerializer(comment).data,
                status=status.HTTP_201_CREATED
            )
        
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class CommentViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for Comment model.
    
    Provides list and retrieve actions for comments.
    Includes filtering for moderation view.
    """
    queryset = Comment.objects.all()
    serializer_class = CommentSerializer
    
    def get_queryset(self):
        queryset = Comment.objects.all()
        
        # Filter by flagged status (for moderator view)
        flagged = self.request.query_params.get('flagged', None)
        if flagged is not None:
            queryset = queryset.filter(flagged=flagged.lower() == 'true')
        
        # Filter by post
        post_id = self.request.query_params.get('post', None)
        if post_id is not None:
            queryset = queryset.filter(post_id=post_id)
        
        return queryset

