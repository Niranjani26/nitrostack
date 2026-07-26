from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from .models import AttendeeProfile, ConnectionRecord
from .serializers import AttendeeProfileSerializer, ConnectionRecordSerializer
from .matching import calculate_match_score
import io
import base64

try:
    import qrcode
except ImportError:
    qrcode = None

class ProfileListCreateView(APIView):
    def get(self, request):
        profiles = AttendeeProfile.objects.all()
        serializer = AttendeeProfileSerializer(profiles, many=True)
        return Response({'success': True, 'data': serializer.data})

    def post(self, request):
        name = request.data.get('name', '').strip()
        if name:
            existing = AttendeeProfile.objects.filter(name__iexact=name).first()
            if existing:
                serializer = AttendeeProfileSerializer(existing)
                return Response({'success': True, 'data': {'user': serializer.data}, 'isExisting': True})

        serializer = AttendeeProfileSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({'success': True, 'data': {'user': serializer.data}, 'isExisting': False}, status=status.HTTP_201_CREATED)
        return Response({'success': False, 'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

class ProfileDetailView(APIView):
    def get(self, request, pk):
        profile = get_object_or_404(AttendeeProfile, pk=pk)
        serializer = AttendeeProfileSerializer(profile)
        return Response({'success': True, 'data': serializer.data})

class MatchesView(APIView):
    def get(self, request):
        user_id = request.query_params.get('userId')
        if not user_id:
            return Response({'success': False, 'error': 'userId parameter is required'}, status=400)

        profiles = list(AttendeeProfile.objects.all().values())
        target_user = next((p for p in profiles if p['id'] == user_id), None)
        if not target_user:
            return Response({'success': False, 'error': 'User not found'}, status=404)

        candidates = [p for p in profiles if p['id'] != user_id]
        matches = [calculate_match_score(target_user, c) for c in candidates]
        matches.sort(key=lambda x: x['score'], reverse=True)

        return Response({
            'success': True,
            'data': {
                'targetUser': target_user,
                'matches': matches[:15],
                'totalEvaluated': len(candidates)
            }
        })

class ConnectView(APIView):
    def post(self, request):
        scanner_id = request.data.get('scannerUserId')
        scanned_id = request.data.get('scannedUserId')
        note = request.data.get('note', '')

        scanner = get_object_or_404(AttendeeProfile, pk=scanner_id)
        scanned = get_object_or_404(AttendeeProfile, pk=scanned_id)

        connection, created = ConnectionRecord.objects.get_or_create(
            scanner_user=scanner,
            scanned_user=scanned,
            defaults={'note': note}
        )
        if not created and note:
            connection.note = note
            connection.save()

        serializer = ConnectionRecordSerializer(connection)
        return Response({'success': True, 'data': serializer.data})

class FollowupView(APIView):
    def post(self, request):
        connection_id = request.data.get('connectionId')
        connection = get_object_or_404(ConnectionRecord, pk=connection_id)

        target = connection.scanner_user
        candidate = connection.scanned_user
        match_info = calculate_match_score(
            AttendeeProfileSerializer(target).data,
            AttendeeProfileSerializer(candidate).data
        )

        subject = f"Following up from CONVERGE 2026 — {target.name} & {candidate.name}"
        body = (
            f"Hi {candidate.name},\n\n"
            f"It was fantastic connecting with you at CONVERGE 2026!\n\n"
            f"I was really intrigued by your work as {candidate.role} at {candidate.company}. "
            f"As discussed ({match_info['primaryReason']}), I would love to explore synergy around "
            f"{', '.join(match_info['matchedTags']['theyOfferWhatYouNeed'] or candidate.offering)}.\n\n"
            f"Note recorded: \"{connection.note or 'Great conversation on tech roadmap.'}\"\n\n"
            f"Let's schedule a 15-minute call next week to dive deeper.\n\n"
            f"Best regards,\n"
            f"{target.name}\n"
            f"{target.role} @ {target.company}"
        )

        return Response({
            'success': True,
            'data': {
                'connectionId': connection_id,
                'emailDraft': {
                    'to': candidate.email or f"{candidate.name.lower().replace(' ', '.')}@example.com",
                    'subject': subject,
                    'body': body
                }
            }
        })

class QRCodeView(APIView):
    def get(self, request):
        text = request.query_params.get('text', 'CONVERGE_QR')
        if qrcode:
            img = qrcode.make(text)
            buffer = io.BytesIO()
            img.save(buffer, format='PNG')
            b64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
            data_url = f"data:image/png;base64,{b64}"
        else:
            data_url = f"https://api.qrserver.com/v1/create-qr-code/?size=200x200&data={text}"

        return Response({'success': True, 'dataUrl': data_url})
