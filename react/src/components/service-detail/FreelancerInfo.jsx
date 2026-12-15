import styles from "./FreelancerInfo.module.css";

export default function FreelancerInfo({ name, avatar }) {
  return (
    <div className={styles.profile}>
      <img className={styles.avatar} src={avatar} alt={name} />

      <p className={styles.name}>{name}</p>
    </div>
  );
}