import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Media from '@/models/Media';
import mongoose from 'mongoose';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database connection not established');
    }
    const bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: 'media' });

    const objectId = new mongoose.Types.ObjectId(id);
    const files = await bucket.find({ _id: objectId }).toArray();

    if (!files || files.length === 0) {
      return new NextResponse('File not found', { status: 404 });
    }

    const file = files[0] as any;
    const downloadStream = bucket.openDownloadStream(objectId);

    // Convert stream to response
    const stream = new ReadableStream({
      start(controller) {
        downloadStream.on('data', (chunk) => controller.enqueue(chunk));
        downloadStream.on('end', () => controller.close());
        downloadStream.on('error', (err) => controller.error(err));
      },
    });

    return new NextResponse(stream, {
      headers: {
        'Content-Type': file.contentType || file.metadata?.contentType || 'application/octet-stream',
        'Content-Length': file.length.toString(),
        'Content-Disposition': `inline; filename="${file.filename}"`,
      },
    });
  } catch (error: any) {
    console.error('Download error:', error);
    return new NextResponse(error.message, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    
    // Find the media record first to get the GridFS ID
    const media = await Media.findOne({ gridFsId: id });
    if (!media) {
      return NextResponse.json({ error: 'Media not found' }, { status: 404 });
    }

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database connection not established');
    }
    const bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: 'media' });

    // Delete from GridFS
    await bucket.delete(new mongoose.Types.ObjectId(id));

    // Delete from our metadata collection
    await Media.deleteOne({ gridFsId: id });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
