import { useEffect, useState } from 'react';
import Stepper from '../../components/Stepper.jsx';
import { rs } from '../../lib/format.js';

// Curated food photos used when a menu item does not yet have its own uploaded image.
const DISH_PHOTOS = [
  ['malai boti', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT7X5ol-bUgHAwasKJDG5V3h2QI5O9WJfBZFuSCTUOjtQ&s'],
  ['seekh kabab', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSbHXjBmxYPw6ccqrdeakRODv3nZIfpNZbkN_0GKZbF-Q&s=10'],
  ['samosa', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRiIcduY5j5dLi1E-LOq64y1yJLkcsP5ydrgYJAia38CA&s=10'],
  ['aloo tikki', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTZ-KEJcGL_lHmxWaOo8kSfenaPmaWk2jpTbKOoy-e-lA&s=10'],
  ['karahi', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSni4wXmMLjKfA4E2NVgnb1w5wynAiIoAdJOGa8KzvU0g&s=10'],
  ['biryani', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcScDAhKGyLBDr_mEbBH8rbt68iRiIRLXMXYF4BCPnE20g&s=10'],
  ['nihari', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSgag3OwpQd_nd3Lioq-AGImw0BlVPSSK8yaEcC8T8ICA&s=10'],
  ['daal', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTOwUaW_kGNz0NQs4kMH7dz0Dd-SEZngtrWxO6_7qUhOg&s=10'],
  ['palak paneer','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTzMB5xs2M0A95xz7uAFBm61muZvWgSrmtQSz3aLXcpJQ&s=10'],
  ['naan', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTe3YQgBmsr9-w2U2__B4lH_3gIVssCPhiTp64v1FTXYg&s=10'],
  ['roti', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTn2nrrdEG6XrOyVVzKwC1Kt5gIM8lVKAEqI3T37S8wQw&s=10'],
  ['paratha', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFep_0bsEMiUiFTc9h9nnd3EboeBWEEjea_uMCcGHrzQ&s=10'],
  ['lassi', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQAxkEzBeJMyPG7WbzKrskUBNBjWViiPFUS1RP5JBAYtA&s=10'],
  ['margarita', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPo5dyTSUJ8gqLBX4f_9zYAaiAteo39xG5Y1aXVeneeA&s=10'],
  ['chai', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS02sC5oJXKsmaSJ93Kgud-CtEHx-m1XeBF3adbbsSMLQ&s=10'],
  ['soft drink', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRZEWcS2fwQrztGX4JY6FJ8ZUqvKQiLZWZ-kKJILvulHQ&s=10'],
  ['gulab jamun', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRZI8sJv8_Go96Hn3rFD6JiVIElf8mCd1i2bg2uu2E2CA&s=10'],
  ['kheer', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT0OdDnVY34yScuro7gjSMdJFpgwCwSzpKjKbGs9HI1Xg&s=10'],
  ['halwa', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSGNHJJI9bwJnWtp9B9glmhu6TbrE5cQ6WdcaTaSvBLYg&s=10'],
];

function fallbackPhoto(item) {
  const name = item.name.toLowerCase();
  return DISH_PHOTOS.find(([key]) => name.includes(key))?.[1] || DISH_PHOTOS[0][1];
}

/** Dish photo, or a plain tile with the first letter if a photo cannot load. */
export function Thumb({ item, className = '' }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [item.image]);
  const photo = item.image || fallbackPhoto(item);
  const showPhoto = photo && !broken;
  return (
    <div className={`thumb ${className}`}>
      {showPhoto ? (
        <img src={photo} alt={`${item.name} food photo`} loading="lazy" onError={() => setBroken(true)} />
      ) : (
        <span aria-hidden="true">{item.name.charAt(0)}</span>
      )}
    </div>
  );
}

export default function MenuItem({ item, qty, onQty }) {
  const [justAdded, setJustAdded] = useState(false);

  return (
    <article className={`item${item.avail ? '' : ' off'}`}>
      <div className="info">
        <div className="nm">
          <span
            className={`dot${item.veg ? ' v' : ''}`}
            role="img"
            aria-label={item.veg ? 'Vegetarian' : 'Non-vegetarian'}
          />
          <h3>{item.name}</h3>
          {item.tag && <span className="tag">{item.tag}</span>}
        </div>
        <p className="desc">{item.desc}</p>
        <div className="price">{rs(item.price)}</div>
      </div>
      <div className="side">
        <Thumb item={item} />
        <div className="ctl">
          {!item.avail ? (
            <span className="soldout">Sold out</span>
          ) : qty ? (
            <Stepper qty={qty} onChange={onQty} name={item.name} autoFocusPlus={justAdded} />
          ) : (
            <button
              className="btn add"
              aria-label={`Add ${item.name}`}
              onClick={() => {
                setJustAdded(true);
                onQty(1);
              }}
            >
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
