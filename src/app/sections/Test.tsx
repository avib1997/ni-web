// file: src/app/sections/Test.tsx
'use client'

export default function Test() {
  return (
    <>
      <div className="art-deco-wrapper">
        <div className="card">
          <div className="corner top left"></div>
          <div className="corner top right"></div>
          <div className="corner bottom left"></div>
          <div className="corner bottom right"></div>

          <h1>Art Deco Card</h1>
          <p>
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Aliquid error facere quidem quas odit doloribus quos ex beatae quia odio sed vitae dolorum sunt hic corrupti, accusantium
            perferendis ullam unde?
          </p>

          <button className="art-deco-btn">
            <span className="btn-left"></span>
            <span className="btn-right"></span>
            <span className="btn-text">Button</span>
          </button>
        </div>
      </div>

      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Poiret+One&family=Viaoda+Libre&display=swap');

        .art-deco-wrapper {
          /* === פלטת הצבעים החדשה (בז' אבן וכחול מטאלי) === */
          --wrapper-bg: #fcf9f2;
          --card-bg: #f4eee1;
          --text: #362215;

          /* צבע המסגרות והעיטורים - כחול מטאלי */
          --border: #0047b3;

          /* מילוי הכפתור (אבן/בז' חם) */
          --btn-bg: linear-gradient(180deg, #eadcc4, #c4ae8d);

          display: flex;
          justify-content: center;
          align-items: center;
          background: var(--wrapper-bg);
          padding: 2rem;
          min-height: 100vh;
          color: var(--text);
          box-sizing: border-box;
        }

        .art-deco-wrapper * {
          box-sizing: border-box;
        }

        h1 {
          font-family: 'Viaoda Libre', serif;
          text-align: center;
          margin-top: 2rem;
          color: var(--border);
        }

        p {
          font-family: 'Poiret One', cursive;
          line-height: 1.5;
          opacity: 0.9;
          margin-bottom: 4rem;
          text-align: center;
          font-weight: 600;
        }

        /* === עיצוב הכרטיס === */
        .card {
          display: flex;
          flex-direction: column;
          background: var(--card-bg);
          width: 20rem;
          min-height: 30rem;
          border: 1px solid var(--border);
          position: relative;
          padding: 1rem;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
        }

        .corner {
          width: 0.5rem;
          height: 0.5rem;
          border: 1px solid var(--border);
          position: absolute;
        }

        .corner::after,
        .corner::before {
          content: '';
          position: absolute;
        }
        .corner::after {
          width: 2rem;
          height: calc(1rem - 1px);
        }
        .corner::before {
          width: calc(1rem - 1px);
          height: 2rem;
        }

        .corner.left {
          left: -0.5rem;
        }
        .corner.left::after {
          left: calc(-2px + 1rem);
          border-left: 1px solid var(--border);
        }
        .corner.left::before {
          left: -1px;
          border-left: 1px solid var(--border);
        }

        .corner.right {
          right: -0.5rem;
        }
        .corner.right::after {
          right: calc(-2px + 1rem);
          border-right: 1px solid var(--border);
        }
        .corner.right::before {
          right: -1px;
          border-right: 1px solid var(--border);
        }

        .corner.top {
          top: -0.5rem;
        }
        .corner.top::after {
          top: -1px;
          border-top: 1px solid var(--border);
        }
        .corner.top::before {
          top: calc(-2px + 1rem);
          border-top: 1px solid var(--border);
        }

        .corner.bottom {
          bottom: -0.5rem;
        }
        .corner.bottom::after {
          bottom: -1px;
          border-bottom: 1px solid var(--border);
        }
        .corner.bottom::before {
          bottom: calc(-2px + 1rem);
          border-bottom: 1px solid var(--border);
        }

        /* === עיצוב הכפתור המלא === */
        .art-deco-btn {
          display: flex;
          all: unset;
          font-family: 'Viaoda Libre', serif;
          font-weight: bold;
          font-size: 1.1rem;
          text-align: center;

          /* מילוי הכפתור והצורה תמיד גלויים */
          background: var(--btn-bg);
          color: var(--text);
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);

          height: 2.2rem;
          padding: 0 1rem;
          position: relative;
          margin: auto 2rem 2rem 2rem;
          cursor: pointer;
          justify-content: center;
          align-items: center;

          /* מעבר אנימציה חלק רק לגודל ומיקום */
          transition:
            transform 0.3s ease,
            box-shadow 0.3s ease;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.15);
        }

        /* מוודא שהטקסט יושב מעל הצורות הגיאומטריות */
        .btn-text {
          position: relative;
          z-index: 2;
        }

        .btn-left,
        .btn-right {
          position: absolute;
          width: 1.58rem;
          height: 1.58rem;
          border-bottom: 1px solid var(--border);
          border-left: 1px solid var(--border);

          /* המילוי זהה לכפתור וגלוי תמיד */
          background: var(--btn-bg);
          z-index: 1; /* יושב בתוך הכפתור אבל מתחת לטקסט */
        }

        .btn-left::before,
        .btn-right::before {
          content: '';
          width: 0.75rem;
          height: 0.75rem;
          border: 1px solid var(--border);
          position: absolute;
          top: calc(1.1rem - 1px);
          left: calc(-0.4rem - 1px);
        }

        .btn-left::after,
        .btn-right::after {
          content: '';
          width: 0.5rem;
          height: 0.5rem;
          background: var(--border); /* הריבועים הקטנים כחולים מטאליים תמיד */
          position: absolute;
          top: calc(1.1rem - 1px);
          left: calc(0rem - 1px);
        }

        .btn-left {
          left: -0.8rem;
          transform: rotate(45deg);
        }

        .btn-right {
          right: -0.8rem;
          transform: rotate(-135deg);
        }

        /* === אפקט מעבר עכבר === */
        /* רק מגדיל קצת ומרים, בלי להעלים או לשנות צבעים דרסטית */
        .art-deco-btn:hover {
          transform: scale(1.04) translateY(-3px);
          box-shadow: 0 8px 15px rgba(0, 0, 0, 0.2);
        }
      `}</style>
    </>
  )
}
