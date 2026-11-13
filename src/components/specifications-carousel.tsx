import styles from "./specifications-carousel.module.css";

export function SpecificationsCarousel({
  items,
  label = "Especificaciones técnicas",
}: {
  items: { label: string; value: string }[];
  label?: string;
}) {
  const duration = Math.max(18, items.length * 5) * 1000;

  if (!items.length) return null;

  return (
    <section className={styles.carousel} role="region" aria-roledescription="carrusel" aria-label={label}>
      <div className="container">
        <div
          className={styles.viewport}
          tabIndex={0}
          aria-label="Especificaciones en movimiento. Al enfocar esta franja con el teclado, el movimiento se pausa."
          aria-live="off"
        >
          <div
            className={styles.track}
            style={{ animationDuration: `${duration}ms` }}
          >
            {[0, 1].map((copy) => (
              <dl className={styles.set} key={copy} aria-hidden={copy === 1} inert={copy === 1}>
                {items.map((item) => (
                  <div key={item.label} className={styles.item}>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
