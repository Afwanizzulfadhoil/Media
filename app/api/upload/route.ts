import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Media from '@/models/Media';
import mongoose from 'mongoose';

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = file.name;
    const contentType = file.type;
    const size = file.size;
    const type = contentType.startsWith('video/') ? 'video' : 'image';

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database connection not established');
    }
    const bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: 'media' });

    const uploadStream = bucket.openUploadStream(filename, {
      metadata: { type, originalName: filename, contentType },
    });

    const gridFsId = uploadStream.id;

    await new Promise((resolve, reject) => {
      uploadStream.on('error', reject);
      uploadStream.on('finish', resolve);
      uploadStream.write(buffer);
      uploadStream.end();
    });

    const media = await Media.create({
      filename,
      contentType,
      size,
      gridFsId,
      type,
    });

    return NextResponse.json({ success: true, media });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: error.message || 'Upload failed' }, { status: 500 });
  }
}
