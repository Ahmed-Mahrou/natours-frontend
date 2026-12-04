import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[70vh] flex-col items-start justify-center py-20">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-4 text-6xl sm:text-8xl">Off the map.</h1>
      <p className="mt-5 max-w-md text-lg text-forest-900/70">That trail does not exist, or it has been moved.</p>
      <Link to="/" className="btn-primary mt-8">Back to tours</Link>
    </div>
  );
}
