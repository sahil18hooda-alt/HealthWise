'use server';

import { auth } from 'firebase-admin';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const fileSchema = z.object({
  file: z
    .instanceof(File, { message: 'Please select a file.' })
    .refine((file) => file.size > 0, 'Please select a file.')
    .refine((file) => file.size <= 10 * 1024 * 1024, 'File size must be less than 10MB.'),
  userId: z.string(),
});

// Initialize Firebase Admin SDK
if (!getApps().length) {
  initializeApp({
    storageBucket: 'studio-5944054776-dfdef.appspot.com',
  });
}
const db = getFirestore();
const storage = getStorage();

export async function uploadDocument(prevState: any, formData: FormData) {
  const file = formData.get('file-upload') as File;
  const userId = formData.get('userId') as string;

  const validatedFields = fileSchema.safeParse({ file, userId });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  if (!userId) {
    return { message: 'Authentication error. Please log in again.' };
  }
  
  const { file: validatedFile } = validatedFields.data;

  try {
    const fileBuffer = Buffer.from(await validatedFile.arrayBuffer());
    const filePath = `user-documents/${userId}/${Date.now()}-${validatedFile.name}`;
    const fileRef = storage.bucket().file(filePath);

    await fileRef.save(fileBuffer, {
      metadata: {
        contentType: validatedFile.type,
      },
    });

    const [url] = await fileRef.getSignedUrl({
        action: 'read',
        expires: '03-09-2491'
    });

    await db.collection('userDocuments').add({
      userId,
      fileName: validatedFile.name,
      fileType: validatedFile.type,
      filePath,
      downloadUrl: url,
      uploadedAt: new Date(),
    });

    revalidatePath('/health-locker');
    return { success: true, message: 'File uploaded successfully!' };
  } catch (error) {
    console.error('Error uploading file:', error);
    return { message: 'An unexpected error occurred during file upload.' };
  }
}

export async function getDocuments(userId: string) {
    if (!userId) return [];
    
    try {
        const snapshot = await db.collection('userDocuments').where('userId', '==', userId).orderBy('uploadedAt', 'desc').get();
        if (snapshot.empty) {
            return [];
        }
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error("Error fetching documents: ", error);
        return [];
    }
}
