from django.shortcuts import render, redirect, get_object_or_404
from .models import Note
import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.decorators import login_required
from django.contrib.auth import login, authenticate, logout
from django.contrib.auth.forms import UserCreationForm, AuthenticationForm


@login_required
def ma_vue(request):
    if request.method == 'POST':
        Titre = request.POST.get('Titre')
        Contenu = request.POST.get('Contenu')
        background_color = request.POST.get('Color', '#ffffff')
        image = request.FILES.get('Images')
        is_pinned = request.POST.get('is_pinned') == "true"
        
        Note.objects.create(
            owner=request.user,
            title=Titre, 
            content=Contenu,
            background_color=background_color,
            Images=image,
            is_pinned=is_pinned,
        )
        
        print(f"Note créée: {Titre}, {Contenu}, {background_color}, {image}, {is_pinned}")
        return redirect('home')

    # Récupérer les notes épinglées et non-épinglées séparément pour l'utilisateur connecté
    notes = Note.objects.filter(owner=request.user, is_archived=False).order_by('-is_pinned', '-id')
    
    return render(request, "base.html", {"notes": notes})


@login_required
def edit_note(request, id):
    note = get_object_or_404(Note, id=id, owner=request.user)

    if request.method == "POST":
        note.title = request.POST.get("title")
        note.content = request.POST.get("content")
        note.background_color = request.POST.get("background_color", '#ffffff')
        if 'image' in request.FILES:
            note.Images = request.FILES['image']
        note.save()
        return redirect("/")

    return render(request, "edit_note.html", {"note": note})


@login_required
def update_background(request):
    if request.method == 'POST' and request.content_type == 'application/json':
        try:
            data = json.loads(request.body)
            note_id = data.get('note_id')
            note = Note.objects.get(id=note_id, owner=request.user)
            if 'background_color' in data:
                note.background_color = data['background_color']
            note.save()
            return JsonResponse({'status': 'ok'})
        except Note.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Note not found'}, status=404)
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
    return JsonResponse({'status': 'error', 'message': 'Invalid request'}, status=400)


@login_required
@csrf_exempt
def update_note_image(request):
    if request.method == 'POST':
        try:
            note_id = request.POST.get('note_id')
            note = Note.objects.get(id=note_id, owner=request.user)
            if 'image' in request.FILES:
                note.Images = request.FILES['image']
                note.save()
                return JsonResponse({
                    'status': 'ok',
                    'image_url': note.Images.url
                })
            return JsonResponse({'status': 'error', 'message': 'Aucune image fournie'})
        except Note.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Note non trouvée'}, status=404)
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
    return JsonResponse({'status': 'error', 'message': 'Méthode non autorisée'}, status=405)


@login_required
@csrf_exempt
def toggle_pin(request, note_id):
    if request.method == "POST":
        try:
            note = Note.objects.get(id=note_id, owner=request.user)
            note.is_pinned = not note.is_pinned
            note.save()
            return JsonResponse({"status": "ok", "is_pinned": note.is_pinned})
        except Note.DoesNotExist:
            return JsonResponse({"status": "error", "message": "Note non trouvée"}, status=404)
        except Exception as e:
            return JsonResponse({"status": "error", "message": str(e)}, status=400)
    return JsonResponse({"status": "error", "message": "Méthode non autorisée"}, status=405)


@login_required
@csrf_exempt
def update_note_archive(request):
    if request.method == 'POST' and request.content_type == 'application/json':
        try:
            data = json.loads(request.body)
            note_id = data.get('note_id')
            note = Note.objects.get(id=note_id, owner=request.user)
            note.is_archived = data.get('archived', False)
            note.save()
            return JsonResponse({'status': 'ok'})
        except Note.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Note non trouvée'}, status=404)
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
    return JsonResponse({'status': 'error', 'message': 'Méthode invalide'}, status=400)


@login_required
def archive_view(request):
    archived_notes = Note.objects.filter(owner=request.user, is_archived=True).order_by('-id')
    return render(request, "archive.html", {"notes": archived_notes})


def register_view(request):
    if request.method == 'POST':
        form = UserCreationForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            return redirect('home')
    else:
        form = UserCreationForm()
    return render(request, 'register.html', {'form': form})


def login_view(request):
    if request.method == 'POST':
        form = AuthenticationForm(request, data=request.POST)
        if form.is_valid():
            user = form.get_user()
            login(request, user)
            # Store username in session for welcome animation
            request.session['welcome_username'] = user.username
            return redirect('home')
    else:
        form = AuthenticationForm()
    return render(request, 'login.html', {'form': form})


def logout_view(request):
    logout(request)
    return redirect('login')
