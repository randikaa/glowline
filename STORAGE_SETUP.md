# Supabase Storage Setup for Product Images

## Option 1: Via Supabase Dashboard (Recommended)

1. Go to your Supabase Dashboard
2. Navigate to **Storage** in the left sidebar
3. Click **"New bucket"**
4. Configure the bucket:
   - Name: `products`
   - Public bucket: **Toggle ON** (so images are publicly accessible)
   - File size limit: 5MB (or your preference)
   - Allowed MIME types: `image/*`
5. Click **"Create bucket"**

### Set up Storage Policies

After creating the bucket, click on it and go to **Policies**:

1. **Public Read Access** (so anyone can view images):
   - Click "New Policy"
   - Template: "Allow public read access"
   - Or use custom:
     ```sql
     CREATE POLICY "Public Access"
     ON storage.objects FOR SELECT
     USING (bucket_id = 'products');
     ```

2. **Authenticated Upload** (so logged-in users can upload):
   - Click "New Policy"
   - Custom policy:
     ```sql
     CREATE POLICY "Authenticated users can upload"
     ON storage.objects FOR INSERT
     WITH CHECK (
       bucket_id = 'products' 
       AND auth.role() = 'authenticated'
     );
     ```

3. **Admin Delete/Update** (so admins can manage images):
   ```sql
   CREATE POLICY "Admins can delete"
   ON storage.objects FOR DELETE
   USING (
     bucket_id = 'products'
     AND EXISTS (
       SELECT 1 FROM public.users
       WHERE id = auth.uid() AND role = 'admin'
     )
   );
   ```

## Option 2: Via SQL Editor

Run the script: `scripts/006_setup_storage.sql` in your Supabase SQL Editor.

## Verify Setup

1. Go to Storage → products bucket
2. Try uploading a test image manually
3. Check if you can view the image via the public URL
4. Test uploading via your app's "Add Product" form

## Troubleshooting

**Error: "Bucket not found"**
- Make sure the bucket name is exactly `products`
- Check that the bucket was created successfully

**Error: "Permission denied"**
- Verify storage policies are set up correctly
- Make sure you're logged in as admin
- Check RLS policies on the users table

**Images not displaying**
- Ensure the bucket is set to **public**
- Check the image URL format: `https://[project-ref].supabase.co/storage/v1/object/public/products/[filename]`
