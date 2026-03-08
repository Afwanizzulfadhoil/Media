import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Media from '@/models/Media';
import mongoose from 'mongoose';

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const { ids } = await req.json();

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: 'No IDs provided' }, { status: 400 });
    }

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database connection not established');
    }
    const bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: 'media' });

    // Delete each item from GridFS and our metadata collection
    const deletePromises = ids.map(async (id: string) => {
      try {
        const objectId = new mongoose.Types.ObjectId(id);
        await bucket.delete(objectId);
        await Media.deleteOne({ gridFsId: id });
        return { id, success: true };
      } catch (error: any) {
        console.error(`Failed to delete ${id}:`, error);
        return { id, success: false, error: error.message };
      }
    });

    const results = await Promise.all(deletePromises);
    const failed = results.filter(r => !r.success);

    if (failed.length > 0) {
      return NextResponse.json({ 
        success: false, 
        message: `Deleted ${results.length - failed.length} items, but ${failed.length} failed.`,
        failed 
      }, { status: 207 }); // Multi-Status
    }

    return NextResponse.json({ success: true, message: `Successfully deleted ${ids.length} items.` });
  } catch (error: any) {
    console.error('Bulk delete error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
