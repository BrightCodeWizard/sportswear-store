"""Keeps uploaded product photos on Cloudinary.

Free servers forget uploaded files when they restart, so photos live elsewhere.
The SDK reads the account details from the CLOUDINARY_URL setting.
"""
import os
import uuid

import cloudinary
import cloudinary.uploader
from django.core.files.storage import Storage
from django.utils.deconstruct import deconstructible


@deconstructible
class CloudinaryStorage(Storage):
    def get_available_name(self, name, max_length=None):
        # A short random ending, so two "cap.jpg" uploads never overwrite each other
        folder, filename = os.path.split(name)
        stem, extension = os.path.splitext(filename)
        return f"{folder}/{stem[:40]}-{uuid.uuid4().hex[:8]}{extension}"

    def _save(self, name, content):
        public_id = os.path.splitext(name)[0]
        result = cloudinary.uploader.upload(
            content, public_id=public_id, resource_type="image"
        )
        return f"{result['public_id']}.{result['format']}"

    def url(self, name):
        public_id, extension = os.path.splitext(name)
        # Send a smaller, faster copy to shoppers
        return cloudinary.CloudinaryImage(public_id).build_url(
            secure=True,
            format=extension.lstrip("."),
            transformation=[
                {"width": 1600, "crop": "limit"},
                {"quality": "auto"},
            ],
        )

    def exists(self, name):
        return False  # names are already unique

    def delete(self, name):
        cloudinary.uploader.destroy(os.path.splitext(name)[0], invalidate=True)
