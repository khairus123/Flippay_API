<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class FavoriteController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        return MediaResource::collection(
            $request->user()->media()->orderBy('title')->get()
        );
    }

    public function store(Request $request, Media $media): MediaResource
    {
        $request->user()->media()->syncWithoutDetaching([$media->getKey()]);

        return new MediaResource($media);
    }

    public function destroy(Request $request, Media $media)
    {
        $request->user()->media()->detach($media->getKey());

        return response()->noContent();
    }
}
