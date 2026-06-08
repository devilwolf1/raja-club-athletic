import Sidebar from "./Sidebar";
import Topbar from "./Navbar";

const Layout = ({ children }) => {
  return (
    <div style={styles.container}>
      <Sidebar />

      <div style={styles.main}>
        <Topbar />

        <div style={styles.content}>
          {children}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    height: "100vh", // 🔥 VERY IMPORTANT
    overflow: "hidden",
  },

  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    background: "transparent",
  },

  content: {
    flex: 1,
    overflowY: "auto", // 🔥 scroll only content
    padding: "20px",
  },
};

export default Layout;