// W9: red message above the login form
export function Banner({ message }: { message: string }) {
  return (
    <div role='alert' className='bg-error-bg px-4 py-2.5 text-error'>
      {message}
    </div>
  );
}
