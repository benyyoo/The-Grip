import { useContent } from "../store/ContentContext";

export default function ShopsSection() {
  const { content } = useContent();

  return (
    <section id="ducani" className="section">
      <div className="container">
        <h2 className="section-title">
          Gdje <span>kupiti</span>
        </h2>
        <div className="card-grid">
          {content.shops.map((shop) => (
            <div className="panel" key={shop.id}>
              <h3>{shop.name}</h3>
              <p>
                {shop.address && (
                  <>
                    {shop.address}
                    <br />
                  </>
                )}
                {shop.phone && (
                  <>
                    Tel. {shop.phone}
                    <br />
                  </>
                )}
                {shop.desc}
              </p>
              {shop.url && (
                <p className="panel-link">
                  <a href={shop.url} target="_blank" rel="noreferrer">
                    {shop.urlLabel || shop.url}
                  </a>
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
