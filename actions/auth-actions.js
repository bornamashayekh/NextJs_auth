'use server';

import { hashUserPassword } from "@/lib/hash";
import { createUser } from "@/lib/user";
import { redirect } from "next/navigation";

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
        createUser(email, hashedPassword);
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
    redirect('/training');
}