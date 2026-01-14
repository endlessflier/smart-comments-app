"""
Management command to seed the database with sample data.
"""
from django.core.management.base import BaseCommand
from comments.models import Post, Comment


class Command(BaseCommand):
    """Command to populate database with sample blog posts and comments."""
    
    help = 'Seeds the database with sample posts and comments'
    
    def handle(self, *args, **options):
        """Execute the command."""
        self.stdout.write('Seeding database...')
        
        # Clear existing data
        Comment.objects.all().delete()
        Post.objects.all().delete()
        
        # Create sample posts
        posts_data = [
            {
                'title': 'Welcome to Smart Comments!',
                'body': 'This is our first blog post showcasing the Smart Comments system. '
                       'The system automatically moderates comments using AI classification. '
                       'Try adding comments and see how the system flags inappropriate content!'
            },
            {
                'title': 'How AI Moderation Works',
                'body': 'Our comment moderation system uses both rule-based and ML-based approaches. '
                       'Rule-based classification is fast and deterministic, while ML models provide '
                       'more nuanced understanding of content. Comments flagged as potentially '
                       'problematic are marked for moderator review.'
            },
            {
                'title': 'Best Practices for Online Discussions',
                'body': 'Creating healthy online communities requires thoughtful moderation. '
                       'Our Smart Comments system helps by automatically identifying content that '
                       'may need human review, allowing moderators to focus their attention where '
                       'it matters most.'
            },
        ]
        
        posts = []
        for post_data in posts_data:
            post = Post.objects.create(**post_data)
            posts.append(post)
            self.stdout.write(f'Created post: {post.title}')
        
        # Create sample comments
        comments_data = [
            {
                'post': posts[0],
                'author': 'Alice Johnson',
                'text': 'This is amazing! Thank you for building this system.',
            },
            {
                'post': posts[0],
                'author': 'Bob Smith',
                'text': 'Very helpful and informative post.',
            },
            {
                'post': posts[1],
                'author': 'Charlie Brown',
                'text': 'Could you explain more about the ML models used?',
            },
            {
                'post': posts[1],
                'author': 'Diana Prince',
                'text': 'Great explanation of the classification system!',
            },
            {
                'post': posts[2],
                'author': 'Eve Wilson',
                'text': 'I appreciate the focus on healthy online communities.',
            },
        ]
        
        for comment_data in comments_data:
            comment = Comment.objects.create(**comment_data)
            self.stdout.write(
                f'Created comment by {comment.author} '
                f'(flagged: {comment.flagged})'
            )
        
        self.stdout.write(
            self.style.SUCCESS(
                f'\nSuccessfully seeded {len(posts)} posts and '
                f'{len(comments_data)} comments!'
            )
        )

