import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Game1 from '../../components/Game1';

export default async function HomePage() {
  const cookieStore = await cookies();
  const isLoggedIn = cookieStore.get('auth-session')?.value === 'true';

  if (!isLoggedIn) {
    redirect('/auth/not-authorized');
  }

  return (
    <div className="flex min-h-screen w-full flex-col items-center pt-4">
      <h1 className="mb-6 text-5xl font-bold text-black">Selamat Datang!</h1>
      <Game1 />
    </div>
  );
}