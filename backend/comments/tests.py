"""
Tests for the comments application.
"""
from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from .models import Post, Comment
from .classifier import CommentClassifier


class PostModelTest(TestCase):
    """Test cases for Post model."""
    
    def setUp(self):
        self.post = Post.objects.create(
            title="Test Post",
            body="This is a test post body."
        )
    
    def test_post_creation(self):
        """Test that a post can be created."""
        self.assertEqual(self.post.title, "Test Post")
        self.assertEqual(self.post.body, "This is a test post body.")
        self.assertIsNotNone(self.post.created_at)
    
    def test_post_string_representation(self):
        """Test the string representation of a post."""
        self.assertEqual(str(self.post), "Test Post")


class CommentModelTest(TestCase):
    """Test cases for Comment model."""
    
    def setUp(self):
        self.post = Post.objects.create(
            title="Test Post",
            body="Test body"
        )
        self.comment = Comment.objects.create(
            post=self.post,
            author="John Doe",
            text="Great post!",
            flagged=False
        )
    
    def test_comment_creation(self):
        """Test that a comment can be created."""
        self.assertEqual(self.comment.author, "John Doe")
        self.assertEqual(self.comment.text, "Great post!")
        self.assertFalse(self.comment.flagged)
        self.assertEqual(self.comment.post, self.post)


class CommentClassifierTest(TestCase):
    """Test cases for CommentClassifier."""
    
    def setUp(self):
        self.classifier = CommentClassifier()
    
    def test_safe_comment(self):
        """Test that safe comments are classified correctly."""
        safe_comments = [
            "This is a great post, thank you!",
            "Very helpful information.",
            "I appreciate this content.",
        ]
        for text in safe_comments:
            result = self.classifier.classify(text)
            self.assertEqual(result, "safe", f"Failed for: {text}")
    
    def test_inappropriate_language(self):
        """Test that inappropriate language is flagged."""
        inappropriate_comments = [
            "This is fucking terrible",
            "You are a stupid bitch",
            "Go to hell and die",
        ]
        for text in inappropriate_comments:
            result = self.classifier.classify(text)
            self.assertEqual(result, "needs_review", f"Failed for: {text}")
    
    def test_spam_patterns(self):
        """Test that spam patterns are detected."""
        spam_comments = [
            "Visit my site http://example.com and http://spam.com for deals!",
            "AAAAAAAA",  # Repeated characters
            "BUY VIAGRA NOW CHEAP PRICES",  # All caps
        ]
        for text in spam_comments:
            result = self.classifier.classify(text)
            self.assertEqual(result, "needs_review", f"Failed for: {text}")
    
    def test_short_comments(self):
        """Test that very short comments are flagged."""
        result = self.classifier.classify("ok")
        self.assertEqual(result, "needs_review")
    
    def test_long_comments(self):
        """Test that very long comments are flagged."""
        long_text = "a" * 2500
        result = self.classifier.classify(long_text)
        self.assertEqual(result, "needs_review")


class PostAPITest(APITestCase):
    """Test cases for Post API endpoints."""
    
    def setUp(self):
        self.post1 = Post.objects.create(
            title="First Post",
            body="First post body"
        )
        self.post2 = Post.objects.create(
            title="Second Post",
            body="Second post body"
        )
    
    def test_list_posts(self):
        """Test listing all posts."""
        url = reverse('post-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
    
    def test_retrieve_post(self):
        """Test retrieving a single post."""
        url = reverse('post-detail', args=[self.post1.id])
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], "First Post")
    
    def test_add_comment_to_post(self):
        """Test adding a comment to a post."""
        url = reverse('post-add-comment', args=[self.post1.id])
        data = {
            'author': 'Jane Doe',
            'text': 'This is a great post!'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['author'], 'Jane Doe')
        self.assertFalse(response.data['flagged'])
        
        # Verify comment was created
        self.assertEqual(Comment.objects.count(), 1)
    
    def test_add_inappropriate_comment(self):
        """Test that inappropriate comments are flagged."""
        url = reverse('post-add-comment', args=[self.post1.id])
        data = {
            'author': 'Bad User',
            'text': 'This is fucking terrible spam viagra'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data['flagged'])


class CommentAPITest(APITestCase):
    """Test cases for Comment API endpoints."""
    
    def setUp(self):
        self.post = Post.objects.create(
            title="Test Post",
            body="Test body"
        )
        self.comment1 = Comment.objects.create(
            post=self.post,
            author="User 1",
            text="Great!",
            flagged=False
        )
        self.comment2 = Comment.objects.create(
            post=self.post,
            author="User 2",
            text="Bad comment",
            flagged=True
        )
    
    def test_list_comments(self):
        """Test listing all comments."""
        url = reverse('comment-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
    
    def test_filter_flagged_comments(self):
        """Test filtering comments by flagged status."""
        url = reverse('comment-list')
        response = self.client.get(url, {'flagged': 'true'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertTrue(response.data[0]['flagged'])
    
    def test_filter_comments_by_post(self):
        """Test filtering comments by post."""
        url = reverse('comment-list')
        response = self.client.get(url, {'post': self.post.id})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)

