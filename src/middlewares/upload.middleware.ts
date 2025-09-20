import { createUploadMiddleware } from '../helpers/fileUploader';
import config from '../config';

export const uploadProfilePicture = createUploadMiddleware({
    profilePicture: {
        allowedMimeTypes: config.mimetypes.images,
        maxSize: config.uploads.profilePicture.size,
        folder: "profiles"
    },
});
