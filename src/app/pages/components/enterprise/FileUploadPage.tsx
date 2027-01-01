import { useState } from 'react';
import { ComponentPage, Showcase } from '../ComponentPage';
import { Field, FileUpload, FileUploadAvatarZone } from '../../../components/ui';

/** Stands in for a real request. Files whose name contains "fail" fail the first time, to show retry. */
const failed = new Set<string>();
function demoUpload(file: File, { onProgress, signal }: { onProgress: (percent: number) => void; signal: AbortSignal }) {
  return new Promise<void>((resolve, reject) => {
    let percent = 0;
    const timer = setInterval(() => {
      percent += 10;
      onProgress(percent);
      if (percent === 50 && /fail/i.test(file.name) && !failed.has(file.name)) {
        failed.add(file.name);
        clearInterval(timer);
        reject(new Error('The connection dropped'));
      } else if (percent >= 100) {
        clearInterval(timer);
        resolve();
      }
    }, 150);
    signal.addEventListener('abort', () => { clearInterval(timer); reject(new Error('Cancelled')); });
  });
}

export function FileUploadPage() {
  const [count, setCount] = useState(0);
  return (
    <ComponentPage title="File Upload" description="A drop zone that checks type, size and count, lists the files and uploads them with your own function.">
      <Showcase title="Upload with progress" description="You provide onUpload; the component handles progress, errors, retry and cancelling. In this demo nothing leaves your browser. A file with “fail” in its name fails once." delay={0.05}
        code={`import { FileUpload } from '@cosmos-ds/react';

<FileUpload
  accept="image/*,.pdf,.zip"
  maxSize={50 * 1024 * 1024}
  maxFiles={10}
  onUpload={async (file, { signal }) => {
    const body = new FormData();
    body.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body, signal });
    if (!res.ok) throw new Error('Upload failed');
  }}
/>

// fetch cannot report upload progress. To show it, send with
// XMLHttpRequest or your storage SDK and call onProgress(0 to 100).`}>
        <FileUpload accept="image/*,.pdf,.zip" maxSize={50 * 1024 * 1024} maxFiles={10} formats={['Images', 'PDF', 'ZIP']} onUpload={demoUpload} />
      </Showcase>

      <Showcase title="Collect files for a form" description="Without onUpload the files are only collected, so you can send them on submit. Grid view shows image previews." delay={0.1}
        code={`const [files, setFiles] = useState<File[]>([]);

<Field label="Photos" hint="JPG, PNG or WebP.">
  <FileUpload
    accept=".jpg,.jpeg,.png,.webp"
    maxSize={5 * 1024 * 1024}
    maxFiles={4}
    viewMode="grid"
    onFilesChange={setFiles}
    onFilesReject={(rejections) => console.log(rejections)}
  />
</Field>`}>
        <div className="w-full space-y-2">
          <Field label="Photos" hint="JPG, PNG or WebP.">
            <FileUpload accept=".jpg,.jpeg,.png,.webp" maxSize={5 * 1024 * 1024} maxFiles={4} viewMode="grid" onFilesChange={(files) => setCount(files.length)} />
          </Field>
          <p className="text-sm text-muted-foreground">{`${count} ready to send`}</p>
        </div>
      </Showcase>

      <Showcase title="One file, and pictures" description="Set multiple to false to replace the file each time." delay={0.15}
        code={`<FileUpload multiple={false} accept=".csv" label="Drop a CSV here, or click to browse" />
<FileUploadAvatarZone initials="AL" onChange={setPicture} />`}>
        <div className="flex w-full flex-wrap items-center gap-6">
          <FileUpload className="max-w-md" multiple={false} accept=".csv" label="Drop a CSV here, or click to browse" />
          <FileUploadAvatarZone initials="AL" />
        </div>
      </Showcase>
    </ComponentPage>
  );
}
