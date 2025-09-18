'use server';

import {z} from 'zod';
import {getApps, initializeApp, cert} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {getStorage} from 'firebase-admin/storage';
import {auth} from 'firebase-admin';

const fileSchema = z.object({
  file: z
    .instanceof(File, {message: 'Please upload a file.'})
    .refine(file => file.size > 0, 'Please upload a file.'),
  userId: z.string(),
});

// Ensure you have your service account credentials in your environment variables
// In a real production app, use a secure secret management service.
const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : null;

if (!getApps().length) {
  if (serviceAccount) {
    initializeApp({
      credential: cert(serviceAccount),
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    });
  } else {
    console.warn(
      'Firebase Admin SDK not initialized. Missing FIREBASE_SERVICE_ACCOUNT.'
    );
  }
}

export async function uploadDocument(prevState: any, formData: FormData) {
  if (!serviceAccount) {
    return {message: 'Server is not configured for file uploads.'};
  }

  const validatedFields = fileSchema.safeParse({
    file: formData.get('file'),
    userId: formData.get('userId'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const {file, userId} = validatedFields.data;

  try {
    const bucket = getStorage().bucket();
    const filePath = `user-documents/${userId}/${Date.now()}-${file.name}`;
    const fileBuffer = Buffer.from(await file.arrayBuffer());

    const fileUpload = bucket.file(filePath);

    await fileUpload.save(fileBuffer, {
      metadata: {
        contentType: file.type,
      },
    });

    // Make the file public for simplicity in this prototype
    // For production, you'd use signed URLs.
    await fileUpload.makePublic();
    
    const publicUrl = fileUpload.publicUrl();

    // Save metadata to Firestore
    const db = getFirestore();
    await db.collection('users').doc(userId).collection('documents').add({
      fileName: file.name,
      fileUrl: publicUrl,
      uploadDate: new Date().toISOString(),
      filePath: filePath,
    });

    return {
      success: true,
      message: `${file.name} uploaded successfully!`,
      data: {
        fileName: file.name,
        fileUrl: publicUrl,
        uploadDate: new Date().toISOString(),
      },
    };
  } catch (error) {
    console.error('Upload Error:', error);
    if (error instanceof Error) {
        return { message: `Upload failed: ${error.message}` };
    }
    return {message: 'An unexpected error occurred during file upload.'};
  }
}
