document.addEventListener('DOMContentLoaded', () => {
    const authForm = document.getElementById('authForm');
    const firstName = document.getElementById('firstName');
    const lastName = document.getElementById('lastName');
    const email = document.getElementById('email');
    const password = document.getElementById('password');
    const confirmPassword = document.getElementById('confirmPassword');
    const confirmPasswordGroup = document.getElementById('confirmPasswordGroup');
    const nameRow = document.getElementById('nameRow');
    const errorMessage = document.getElementById('errorMessage');
    const authSubtitle = document.getElementById('authSubtitle');
    const authBtn = document.getElementById('authBtn');
    const toggleAuthLink = document.getElementById('toggleAuthLink');
    const toggleText = document.getElementById('toggleText');

    let isLoginMode = false;

    // Toggle between Login and Signup modes
    const toggleAuthMode = (e) => {
        if (e) e.preventDefault();
        isLoginMode = !isLoginMode;

        if (isLoginMode) {
            authSubtitle.textContent = 'Connectez-vous à votre compte';
            authBtn.textContent = 'Se connecter';
            toggleText.textContent = "Pas encore de compte ?";
            toggleAuthLink.textContent = "S'inscrire";
            nameRow.style.display = 'none';
            confirmPasswordGroup.style.display = 'none';
            firstName.required = false;
            lastName.required = false;
            confirmPassword.required = false;
        } else {
            authSubtitle.textContent = 'Rejoignez notre communauté aujourd\'hui';
            authBtn.textContent = 'S\'inscrire';
            toggleText.textContent = "Déjà un compte ?";
            toggleAuthLink.textContent = "Connectez-vous";
            nameRow.style.display = 'flex';
            confirmPasswordGroup.style.display = 'block';
            firstName.required = true;
            lastName.required = true;
            confirmPassword.required = true;
        }
        errorMessage.style.display = 'none';
    };

    toggleAuthLink.addEventListener('click', toggleAuthMode);

    authForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const emailVal = email.value.trim().toLowerCase();
        const passwordVal = password.value;
        const allUsers = JSON.parse(localStorage.getItem('letschat_users') || '[]');

        if (isLoginMode) {
            // LOGIN LOGIC
            const user = allUsers.find(u => u.email === emailVal);

            if (!user) {
                showError("Aucun compte trouvé avec cet email.");
                return;
            }

            // In a real app, passwords would be hashed.
            // For this version, we simulate the check.
            // Assuming for now they used their password as stored in newUser.password (Wait, I didn't store password in the last version).
            // Let's assume ANY correctly formatted password works for this demo OR update signup to store it.
            // Actually, let's fix sign up to store password and then check it.
            if (user.password && user.password !== passwordVal) {
                showError("Mot de passe incorrect.");
                return;
            }

            handleSuccessRedirect(user.id);
        } else {
            // SIGNUP LOGIC
            if (password.value !== confirmPassword.value) {
                showError("Les mots de passe ne correspondent pas.");
                confirmPassword.style.animation = 'shake 0.4s ease-in-out';
                setTimeout(() => confirmPassword.style.animation = '', 400);
                return;
            }

            if (allUsers.find(u => u.email === emailVal)) {
                showError("Cette adresse email est déjà utilisée.");
                return;
            }

            // Create new user object
            const fName = firstName.value.trim();
            const lName = lastName.value.trim();
            const initials = (fName[0] + (lName ? lName[0] : '')).toUpperCase();
            const colors = [
                "linear-gradient(135deg,#667eea,#764ba2)",
                "linear-gradient(135deg,#f093fb,#f5576c)",
                "linear-gradient(135deg,#4facfe,#00f2fe)",
                "linear-gradient(135deg,#43e97b,#38f9d7)",
                "linear-gradient(135deg,#fa709a,#fee140)",
                "linear-gradient(135deg,#ff9a9e,#fecfef)",
            ];
            const color = colors[allUsers.length % colors.length];

            const newUser = {
                id: Date.now(),
                firstName: fName,
                lastName: lName,
                email: emailVal,
                password: passwordVal, // Store password (demo only!)
                username: '@' + fName.toLowerCase() + (lName ? '.' + lName[0].toLowerCase() : ''),
                avatarColor: color,
                coverColor: color,
                initials: initials,
                friends: 0,
                posts: 0,
                following: 0,
                joinedAt: new Date().toISOString()
            };

            allUsers.push(newUser);
            localStorage.setItem('letschat_users', JSON.stringify(allUsers));
            handleSuccessRedirect(newUser.id);
        }
    });

    function showError(msg) {
        errorMessage.textContent = msg;
        errorMessage.style.display = 'block';
    }

    function handleSuccessRedirect(userId) {
        errorMessage.style.display = 'none';
        
        const originalText = authBtn.innerText;
        authBtn.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> Chargement...";
        authBtn.style.opacity = '0.8';
        authBtn.disabled = true;

        setTimeout(() => {
            const successMsg = isLoginMode ? "Connexion réussie !" : "Inscription réussie !";
            authBtn.innerHTML = `<i class='bx bx-check'></i> ${successMsg}`;
            authBtn.style.background = "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)";

            // Save session
            sessionStorage.setItem('letschat_current_id', String(userId));

            setTimeout(() => {
                window.location.href = 'app.html';
            }, 1000);
        }, 1500);
    }

    // Input icon interactions
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            const icon = input.nextElementSibling;
            if (icon) icon.style.color = '#fff';
        });
        input.addEventListener('blur', () => {
            const icon = input.nextElementSibling;
            if (icon && input.value === '') icon.style.color = 'rgba(255,255,255,0.5)';
        });
    });
});
