'use server';

import { createAuthSession , destroySession } from "@/lib/auth";
import { hashUserPassword, verifyPassword } from "@/lib/hash";
import { createUser, getUserByEmail } from "@/lib/user";
import { redirect } from "next/navigation";

export async function auth(mode, prevState, formData) {
    if (mode === 'login') {
        return login(prevState,formData);
    } else {
        
        return signup(prevState,formData);
    }
}
export async function signup(prevState,formData) {
    const email = formData.get('email');
    const password = formData.get('password');
    let errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {

        errors.email = 'Please enter a valid email';
}

    if (password.trim().length < 8) {
        errors.password = 'password must be at least 8 characters long';
    }
    if (Object.keys(errors).length > 0) {
        console.log(errors);
        return {
         errors,   //errors: errors
        };
    }
    //storing datas in db
    const hashedPassword = hashUserPassword(password);
    try {
      const id =   createUser(email, hashedPassword);
     await createAuthSession(id)
     redirect('/training');
    } catch (e) {
        if (e.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return {
                errors: {
                    email : 'it seems like an account for the chosen email exists'
                }
            }
        }
        throw e;
    }
}

export async function login(prevState, formData) {
        const email = formData.get('email');
    const password = formData.get('password');
    const existingUser = getUserByEmail(email);
    if (!existingUser) {
        return {
            errors: {
                email:'there was no account with this email , check the cridentials'
            }
        }
    }
    const isValidPassword = verifyPassword(existingUser.password, password)
    if (!isValidPassword) {
             return {
            errors: {
                password:'wrong password'
            }
        }
    }
    await createAuthSession(existingUser.id);
    redirect('/training');
}

export async function logout() {
    await destroySession();
    redirect('/?mode=login');
}
