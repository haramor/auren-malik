export default function BusinessPage() {
  return (
    <div className="flex flex-col items-center justify-center">
      <div className="flex items-center justify-center w-full px-6 py-10 border-b">
        <div className="max-w-[1350px] w-full">
          <h1 className="text-3xl font-medium tracking-tight">Business details</h1>
        </div>
      </div>
      <div className="p-6 flex justify-center w-full">
        <div className="max-w-[1350px] w-full">
          <p>This is the business page content.</p>
          <p>Here you can manage your business settings and information.</p>
          <p>More features will be added soon!</p>
        </div>
      </div>
    </div>
  );
}
