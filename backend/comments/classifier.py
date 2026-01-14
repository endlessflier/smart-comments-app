"""
Comment classification service for content moderation.

This module provides both rule-based and ML-based classification
to determine if comments need moderation review.
"""
import re
from typing import Literal
from django.conf import settings


ClassificationResult = Literal["safe", "needs_review"]


class CommentClassifier:
    """
    Service to classify comments as 'safe' or 'needs_review'.
    
    Supports two modes:
    1. Rule-based: Fast, deterministic classification using patterns
    2. ML-based: Uses Hugging Face sentiment analysis model
    """
    
    # Patterns that trigger review
    INAPPROPRIATE_PATTERNS = [
        r'\b(spam|scam|viagra|casino|crypto)\b',
        r'\b(hate|kill|die|suicide)\b',
        r'\b(fuck|shit|damn|bitch|ass|crap)',  # Match word start (allows fucking, shitty, etc)
        r'https?://[^\s]+\b.*https?://[^\s]+',  # Multiple URLs
        r'(.)\1{4,}',  # Repeated characters (aaaaa)
        r'[A-Z\s]{20,}',  # ALL CAPS for extended text
    ]
    
    # Positive indicators
    SAFE_PATTERNS = [
        r'\b(thank|thanks|great|awesome|good|nice|helpful|appreciate)\b',
    ]
    
    def __init__(self):
        self.mode = getattr(settings, 'CLASSIFICATION_MODE', 'rule_based')
        self._ml_classifier = None
    
    def classify(self, text: str) -> ClassificationResult:
        """
        Classify a comment as 'safe' or 'needs_review'.
        
        Args:
            text: The comment text to classify
            
        Returns:
            Classification result: 'safe' or 'needs_review'
        """
        if self.mode == 'ml':
            return self._classify_ml(text)
        return self._classify_rule_based(text)
    
    def _classify_rule_based(self, text: str) -> ClassificationResult:
        """
        Rule-based classification using pattern matching.
        
        This is fast and doesn't require ML models, making it ideal
        for production with low latency requirements.
        """
        text_lower = text.lower()
        
        # Check for inappropriate content (use original text for CAPS check)
        for pattern in self.INAPPROPRIATE_PATTERNS:
            # ALL CAPS pattern should check original text, not lowercase
            if pattern == r'[A-Z\s]{20,}':
                if re.search(pattern, text):  # Check original text without IGNORECASE
                    return "needs_review"
            else:
                if re.search(pattern, text_lower, re.IGNORECASE):
                    return "needs_review"
        
        # Very short comments might be spam
        if len(text.strip()) < 5:
            return "needs_review"
        
        # Very long comments might be spam
        if len(text) > 2000:
            return "needs_review"
        
        # Check for excessive special characters (excluding common punctuation)
        # Allow common punctuation like . , ! ? ' " : -
        allowed_punctuation = """.,!?'\":-"""
        special_chars = sum(1 for c in text if not c.isalnum() and not c.isspace() and c not in allowed_punctuation)
        if len(text) > 0:
            special_char_ratio = special_chars / len(text)
            if special_char_ratio > 0.3:
                return "needs_review"
        
        return "safe"
    
    def _classify_ml(self, text: str) -> ClassificationResult:
        """
        ML-based classification using Hugging Face transformers.
        
        Uses a sentiment analysis model to detect potentially
        toxic or negative content.
        """
        try:
            if self._ml_classifier is None:
                from transformers import pipeline
                # Using a lightweight sentiment model
                self._ml_classifier = pipeline(
                    "sentiment-analysis",
                    model="distilbert-base-uncased-finetuned-sst-2-english"
                )
            
            # First apply rule-based filters
            rule_result = self._classify_rule_based(text)
            if rule_result == "needs_review":
                return "needs_review"
            
            # Then apply ML model
            result = self._ml_classifier(text[:512])[0]  # Truncate to model limit
            
            # If sentiment is negative with high confidence, flag for review
            if result['label'] == 'NEGATIVE' and result['score'] > 0.85:
                return "needs_review"
            
            return "safe"
            
        except Exception as e:
            # Fallback to rule-based if ML fails
            print(f"ML classification failed: {e}, falling back to rule-based")
            return self._classify_rule_based(text)


# Singleton instance
_classifier_instance = None


def get_classifier() -> CommentClassifier:
    """Get or create the classifier singleton instance."""
    global _classifier_instance
    if _classifier_instance is None:
        _classifier_instance = CommentClassifier()
    return _classifier_instance

