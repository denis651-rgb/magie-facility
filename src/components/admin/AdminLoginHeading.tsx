import AdminPasswordVisibility from "./AdminPasswordVisibility";

export default function AdminLoginHeading() {
  return (
    <>
      <AdminPasswordVisibility />
      <div className="magie-login-crest">
        <img src="/images/magie-login-crest.webp" alt="MAGIE Facility Service C&D" width={320} height={320} />
      </div>
      <h1 className="magie-login-heading">¡Bienvenido!</h1>
    </>
  );
}
