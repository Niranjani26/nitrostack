from django.urls import path
from .views import (
    ProfileListCreateView,
    ProfileDetailView,
    MatchesView,
    ConnectView,
    FollowupView,
    QRCodeView
)

urlpatterns = [
    path('profiles', ProfileListCreateView.as_view(), name='profile-list-create'),
    path('profiles/<str:pk>', ProfileDetailView.as_view(), name='profile-detail'),
    path('matches', MatchesView.as_view(), name='matches'),
    path('connect', ConnectView.as_view(), name='connect'),
    path('generate-followup', FollowupView.as_view(), name='generate-followup'),
    path('qr', QRCodeView.as_view(), name='qr-code'),
]
