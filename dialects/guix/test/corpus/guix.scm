===
Guix G-expressions
===

#~(string-append #$coreutils "/bin/uname")
#~(list #$@(list coreutils grep) #$grep)
#~'(one #$two)

---

(program
  (gexp
    (list
      (symbol)
      (ungexp
        (symbol))
      (string)))
  (gexp
    (list
      (symbol)
      (ungexp_splicing
        (list
          (symbol)
          (symbol)
          (symbol)))
      (ungexp
        (symbol))))
  (gexp
    (quote
      (list
        (symbol)
        (ungexp
          (symbol))))))

===
Guix native references
===

#~(list #+native #+@(list one two))

---

(program
  (gexp
    (list
      (symbol)
      (ungexp_native
        (symbol))
      (ungexp_native_splicing
        (list
          (symbol)
          (symbol)
          (symbol))))))

===
Guix intertoken space after a prefix
===

#~ ; body follows a comment
  (list #$ value #$@ (one))

---

(program
  (gexp
    (comment)
    (list
      (symbol)
      (ungexp
        (symbol))
      (ungexp_splicing
        (list
          (symbol))))))

===
Guix output references and nesting
===

#~(list #$coreutils:debug #$(f #~(g #$x)) #$output)

---

(program
  (gexp
    (list
      (symbol)
      (ungexp
        (symbol))
      (ungexp
        (list
          (symbol)
          (gexp
            (list
              (symbol)
              (ungexp
                (symbol))))))
      (ungexp
        (symbol)))))

===
Guile syntax is inherited
===

(1+ n) (@ (guix gexp) x) #:key #vu8(1) #u8(1) #nil #\a #{a b}# a#$b

---

(program
  (list
    (symbol)
    (symbol))
  (list
    (symbol)
    (list
      (symbol)
      (symbol))
    (symbol))
  (keyword
    name: (symbol))
  (byte_vector
    (number))
  (array
    prefix: (array_prefix)
    (number))
  (special_object)
  (character)
  (symbol)
  (symbol))

===
A Guix prefix needs a datum
===

(a #~)

---

(program
  (list
    (symbol)
    (gexp
      (MISSING number))))
