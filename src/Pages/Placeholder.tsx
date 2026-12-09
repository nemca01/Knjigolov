function Placeholder({ title }: { title: string }) {
  return (
    <main style={{ padding: "80px 10%", textAlign: "center" }}>
      <h1 style={{ color: "#35244f" }}>{title}</h1>
      <p style={{ color: "#666" }}>Ova stranica uskoro stiže.</p>
    </main>
  );
}

export default Placeholder;